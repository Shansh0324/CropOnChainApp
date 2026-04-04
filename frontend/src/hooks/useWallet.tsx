/**
 * WalletConnect v2 + MetaMask Mobile Integration Hook
 * 
 * Key fixes:
 * 1. Uses optionalNamespaces (no deprecation warnings)
 * 2. Auto-opens MetaMask via metamask.app.link
 * 3. Proper deep linking with wc: URI handling
 * 4. Session restoration on app reopen
 * 5. Handles WalletConnect URI correctly for MetaMask Mobile
 */

import SignClient from "@walletconnect/sign-client";
import * as Linking from "expo-linking";
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import {
    METAMASK_DEEP_LINK,
    WALLETCONNECT_METADATA,
    WALLETCONNECT_OPTIONAL_NAMESPACES,
    WALLETCONNECT_PROJECT_ID,
} from "../config/walletconnect";
import {
    clearWalletSession,
    getWalletSession,
    saveWalletSession,
} from "../storage/walletStorage";

type WalletContextValue = {
  address: string | null;
  isConnected: boolean;
  isInitializing: boolean;
  isConnecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
};

const WalletContext = createContext<WalletContextValue | undefined>(undefined);

let signClient: SignClient | null = null;

/**
 * Initialize WalletConnect SignClient
 * Singleton pattern - only creates one instance
 */
const initClient = async () => {
  if (signClient) return signClient;

  // Validate PROJECT_ID is set (not empty or undefined)
  if (!WALLETCONNECT_PROJECT_ID || WALLETCONNECT_PROJECT_ID.trim() === "") {
    throw new Error(
      "WalletConnect project ID is not set. Please update WALLETCONNECT_PROJECT_ID in src/config/walletconnect.ts",
    );
  }

  signClient = await SignClient.init({
    projectId: WALLETCONNECT_PROJECT_ID,
    metadata: WALLETCONNECT_METADATA,
  });

  return signClient;
};

type WalletProviderProps = {
  children: React.ReactNode;
};

export const WalletProvider: React.FC<WalletProviderProps> = ({
  children,
}) => {
  const [address, setAddress] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);

  /**
   * Restore wallet session on app launch
   * Validates WalletConnect session BEFORE setting address to avoid
   * race conditions where isConnected becomes true with a stale address.
   */
  useEffect(() => {
    const bootstrap = async () => {
      try {
        const session = await getWalletSession();
        if (!session?.address) {
          // No stored session — user is not connected
          return;
        }

        // If we have a WalletConnect topic, validate it's still active
        if (session.topic) {
          try {
            const client = await initClient();
            const activeSessions = client.session.getAll();
            const existingSession = activeSessions.find(
              (s) => s.topic === session.topic
            );

            if (existingSession) {
              // Session is still active — restore address
              console.log("WalletConnect session restored");
              setAddress(session.address);
            } else {
              // Session expired — clear everything
              console.log("WalletConnect session expired, clearing stored data");
              await clearWalletSession();
            }
          } catch (error) {
            console.warn("Failed to restore WalletConnect session:", error);
            await clearWalletSession();
          }
        } else {
          // No topic stored but address exists — trust the stored address
          setAddress(session.address);
        }
      } catch (error) {
        console.error("Failed to bootstrap wallet:", error);
      } finally {
        setIsInitializing(false);
      }
    };

    void bootstrap();
  }, []);

  /**
   * Connect wallet using WalletConnect v2 + MetaMask Mobile
   * 
   * Flow:
   * 1. Initialize WalletConnect client
   * 2. Create connection request with optionalNamespaces
   * 3. Get WalletConnect URI (wc:...)
   * 4. Open MetaMask Mobile via deep link
   * 5. Wait for user approval in MetaMask
   * 6. Extract address from session
   * 7. Save session to AsyncStorage
   */
  const connect = useCallback(async () => {
    setIsConnecting(true);
    try {
      const client = await initClient();

      // Create connection request using optionalNamespaces (not requiredNamespaces)
      // This prevents deprecation warnings and is more flexible
      const { uri, approval } = await client.connect({
        optionalNamespaces: WALLETCONNECT_OPTIONAL_NAMESPACES,
      });

      if (!uri) {
        throw new Error("Failed to generate WalletConnect URI");
      }

      /**
       * Auto-open MetaMask Mobile
       * 
       * Strategy:
       * 1. First, open MetaMask app via deep link (metamask.app.link)
       * 2. Then, pass the WalletConnect URI so MetaMask can handle it
       * 
       * This ensures MetaMask opens automatically instead of showing a QR code
       */
      try {
        // Open MetaMask first
        const metamaskUrl = `${METAMASK_DEEP_LINK}/wc?uri=${encodeURIComponent(uri)}`;
        const canOpen = await Linking.canOpenURL(metamaskUrl);
        
        if (canOpen) {
          await Linking.openURL(metamaskUrl);
        } else {
          // Fallback: try direct wc: URI (some Android devices)
          await Linking.openURL(uri);
        }
      } catch (linkError) {
        console.warn("Failed to open MetaMask deep link, trying direct URI:", linkError);
        // Fallback to direct URI
        await Linking.openURL(uri);
      }

      /**
       * Wait for user approval in MetaMask
       * This will resolve when user approves/rejects in MetaMask
       */
      const session = await approval();

      /**
       * Extract address from WalletConnect session
       * Format: eip155:1:0xabc... (namespace:chainId:address)
       */
      const allAccounts = session.namespaces?.eip155?.accounts ?? [];

      if (allAccounts.length === 0) {
        throw new Error("No accounts returned from wallet");
      }

      // Get first account and extract address
      const firstAccount = allAccounts[0];
      const accountParts = firstAccount.split(":");
      
      if (accountParts.length < 3) {
        throw new Error("Invalid account format from wallet");
      }

      const chainId = `${accountParts[0]}:${accountParts[1]}`; // eip155:1
      const rawAddress = accountParts[2]; // 0xabc...

      if (rawAddress) {
        setAddress(rawAddress);
        
        // Save full session data for reconnection
        await saveWalletSession({
          address: rawAddress,
          chainId,
          topic: session.topic,
          timestamp: Date.now(),
        });
      } else {
        throw new Error("Failed to extract address from session");
      }
    } catch (error) {
      console.error("Wallet connect error:", error);
      
      // Clear any partial state
      setAddress(null);
      await clearWalletSession();
      
      throw error;
    } finally {
      setIsConnecting(false);
    }
  }, []);

  /**
   * Disconnect wallet
   * Clears local state and AsyncStorage
   * Optionally disconnects WalletConnect session
   */
  const disconnect = useCallback(async () => {
    try {
      // Get current session topic before clearing
      const session = await getWalletSession();
      const topic = session?.topic;

      // Clear local state
      setAddress(null);
      await clearWalletSession();

      // Disconnect WalletConnect session if exists
      if (topic && signClient) {
        try {
          await signClient.disconnect({
            topic,
            reason: {
              code: 6000,
              message: "User disconnected",
            },
          });
        } catch (error) {
          // Session might already be disconnected, ignore
          console.warn("Failed to disconnect WalletConnect session:", error);
        }
      }
    } catch (error) {
      console.error("Error during disconnect:", error);
    }
  }, []);

  const value = useMemo(
    () => ({
      address,
      isConnected: !!address,
      isInitializing,
      isConnecting,
      connect,
      disconnect,
    }),
    [address, isInitializing, isConnecting, connect, disconnect],
  );

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = (): WalletContextValue => {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return ctx;
};
