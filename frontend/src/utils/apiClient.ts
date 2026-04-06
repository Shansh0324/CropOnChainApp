/**
 * Authenticated API Client with Automatic Token Refresh
 *
 * Wraps fetch() to:
 * 1. Attach the stored access token to every request
 * 2. Detect 401 "token expired" responses
 * 3. Use the stored refresh token to obtain a new access token
 * 4. Retry the original request with the fresh token
 * 5. If refresh also fails, clear storage and redirect to login
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../config/api";

let isRefreshing = false;
let refreshQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  refreshQueue.forEach((p) => {
    if (error) {
      p.reject(error);
    } else {
      p.resolve(token!);
    }
  });
  refreshQueue = [];
};

/**
 * Attempt to refresh the access token using the stored refresh token.
 * Returns the new access token on success.
 */
const refreshAccessToken = async (): Promise<string> => {
  const refreshToken = await AsyncStorage.getItem("refreshToken");

  if (!refreshToken) {
    throw new Error("No refresh token available");
  }

  const response = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    // Refresh token is also invalid — full logout
    await AsyncStorage.multiRemove(["accessToken", "refreshToken", "user"]);
    throw new Error("Refresh token expired");
  }

  const data = await response.json();

  // Persist the new token pair
  await AsyncStorage.multiSet([
    ["accessToken", data.accessToken],
    ["refreshToken", data.refreshToken],
  ]);

  return data.accessToken;
};

/**
 * Authenticated fetch wrapper.
 *
 * Usage:
 *   const data = await apiFetch("/user/profile");
 *   const data = await apiFetch("/user/update", { method: "PATCH", body: formData });
 */
export const apiFetch = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> => {
  let accessToken = await AsyncStorage.getItem("accessToken");

  // Build headers — preserve custom headers, add auth
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  // Don't set Content-Type for FormData (browser/RN sets multipart boundary)
  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  // First attempt
  let response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // If not 401, return immediately
  if (response.status !== 401) {
    return response;
  }

  // Check if it's actually a token expiration
  const clonedResponse = response.clone();
  try {
    const errorData = await clonedResponse.json();
    if (
      !errorData.message?.includes("expired") &&
      !errorData.message?.includes("Invalid or expired")
    ) {
      // Not a token issue — return as-is
      return response;
    }
  } catch {
    return response;
  }

  // Token expired — try refreshing
  if (isRefreshing) {
    // Another call is already refreshing; queue this one
    return new Promise<Response>((resolve, reject) => {
      refreshQueue.push({
        resolve: async (newToken: string) => {
          headers["Authorization"] = `Bearer ${newToken}`;
          try {
            const retryResponse = await fetch(`${API_URL}${endpoint}`, {
              ...options,
              headers,
            });
            resolve(retryResponse);
          } catch (err) {
            reject(err);
          }
        },
        reject,
      });
    });
  }

  isRefreshing = true;

  try {
    const newToken = await refreshAccessToken();
    processQueue(null, newToken);

    // Retry original request with new token
    headers["Authorization"] = `Bearer ${newToken}`;
    return await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (refreshError) {
    processQueue(refreshError, null);
    throw refreshError;
  } finally {
    isRefreshing = false;
  }
};
