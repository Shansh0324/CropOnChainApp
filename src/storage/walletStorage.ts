import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@wallet_session_v2";

/**
 * Stored wallet session data
 * Stores both address and WalletConnect session info for proper reconnection
 */
export type StoredWalletSession = {
  address: string;
  chainId?: string; // e.g., "eip155:1"
  topic?: string; // WalletConnect session topic for reconnection
  timestamp: number; // When session was created
};

/**
 * Save wallet session to AsyncStorage
 * This persists the connection so user stays logged in on app reopen
 */
export const saveWalletSession = async (session: StoredWalletSession) => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(session));
};

/**
 * Get stored wallet session from AsyncStorage
 * Returns null if no session exists or if data is corrupted
 */
export const getWalletSession = async (): Promise<StoredWalletSession | null> => {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredWalletSession;
    // Validate that we have at least an address
    if (!parsed.address) return null;
    return parsed;
  } catch {
    return null;
  }
};

/**
 * Clear wallet session from AsyncStorage
 * Called on disconnect
 */
export const clearWalletSession = async () => {
  await AsyncStorage.removeItem(STORAGE_KEY);
};
