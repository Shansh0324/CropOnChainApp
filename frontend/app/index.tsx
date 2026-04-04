import { useRouter } from "expo-router";
import { useEffect } from "react";
import { useWallet } from "../src/hooks/useWallet";
import { API_URL } from "../src/config/api";

export default function Index() {
  const router = useRouter();
  const { isConnected, isInitializing, address } = useWallet();

  useEffect(() => {
    if (isInitializing) return;

    let active = true;

    const checkVerification = async () => {
      // If wallet is NOT connected, always go to get-started
      if (!isConnected || !address) {
        if (active) router.replace("/get-started");
        return;
      }

      // Wallet IS connected — check verification status with backend
      try {
        console.log(`Index: Checking verification at ${API_URL}/auth/web3-login for ${address}`);

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);

        const response = await fetch(`${API_URL}/auth/web3-login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ metamaskAddress: address }),
          signal: controller.signal,
        });

        clearTimeout(timeout);

        const data = await response.json();
        console.log("Index: Web3 Login Response -", response.status, data);

        if (!active) return;

        if (response.ok && data.verified) {
          // Fully verified user → go to home
          console.log("Index: User verified → /home");
          router.replace("/home");
        } else if (response.ok && !data.verified) {
          // User exists but not verified → onboarding to complete verification
          console.log("Index: User exists but unverified → /onboarding");
          router.replace("/onboarding");
        } else {
          // 404 or any other error → user doesn't exist, show welcome page
          console.log("Index: No account found → /get-started");
          router.replace("/get-started");
        }
      } catch (err) {
        console.error("Index: API call failed:", err);
        // Network error → show welcome page
        if (active) router.replace("/get-started");
      }
    };

    checkVerification();

    return () => {
      active = false;
    };
  }, [isConnected, isInitializing, address, router]);

  return null;
}

