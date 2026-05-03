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
import { LogBox } from "react-native";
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
import { CHAIN_ID } from "../config/contract";
import {
    clearWalletSession,
    getWalletSession,
    saveWalletSession,
} from "../storage/walletStorage";

// Suppress harmless WalletConnect relay errors
LogBox.ignoreLogs([
    "onRelayMessage() -> failed to process an inbound message",
    "No matching key"
]);

type WalletContextValue = {
  address: string | null;
  chainId: string | null;
  networkName: string;
  isOnVolta: boolean;
  isConnected: boolean;
  isInitializing: boolean;
  isConnecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
};

const getNetworkName = (chain: string | null): string => {
  if (!chain) return "Not Connected";
  if (chain === CHAIN_ID || chain === "eip155:73799") return "Volta Testnet";
  if (chain === "eip155:1") return "Ethereum Mainnet";
  if (chain === "eip155:11155111") return "Sepolia Testnet";
  return `Unknown (${chain})`;
};

const WalletContext = createContext<WalletContextValue | undefined>(undefined);

let signClient: SignClient | null = null;
let clientInitPromise: Promise<SignClient> | null = null;

/**
 * Initialize WalletConnect SignClient
 * Singleton pattern - only creates one instance.
 *
 * After initialization, we proactively clean up any stale sessions
 * to prevent "No matching key" errors from the relay server.
 */
const initClient = async () => {
  if (signClient) return signClient;

  // Prevent concurrent init calls from creating multiple instances
  if (clientInitPromise) return clientInitPromise;

  clientInitPromise = (async () => {
    // Validate PROJECT_ID is set (not empty or undefined)
    if (!WALLETCONNECT_PROJECT_ID || WALLETCONNECT_PROJECT_ID.trim() === "") {
      throw new Error(
        "WalletConnect project ID is not set. Please update WALLETCONNECT_PROJECT_ID in src/config/walletconnect.ts",
      );
    }

    const client = await SignClient.init({
      projectId: WALLETCONNECT_PROJECT_ID,
      metadata: WALLETCONNECT_METADATA,
      logger: "silent",
    });

    // --- Clean up stale sessions ---
    // The relay may still hold messages for sessions that expired on the
    // wallet side but were never explicitly disconnected from this client.
    // Proactively clearing them avoids "No matching key" errors.
    try {
      const allSessions = client.session.getAll();
      for (const session of allSessions) {
        // If the session's expiry is in the past, remove it
        if (session.expiry && session.expiry * 1000 < Date.now()) {
          try {
            await client.disconnect({
              topic: session.topic,
              reason: { code: 6000, message: "Session expired" },
            });
          } catch {
            // Session may already be gone on the relay side — just remove locally
          }
        }
      }
    } catch (cleanupError) {
      console.warn("WalletConnect: session cleanup warning:", cleanupError);
    }

    signClient = client;
    return client;
  })();

  try {
    return await clientInitPromise;
  } catch (error) {
    // Reset so next call retries initialization
    clientInitPromise = null;
    throw error;
  }
};

export const getSignClient = async () => await initClient();

type WalletProviderProps = {
  children: React.ReactNode;
};

export const WalletProvider: React.FC<WalletProviderProps> = ({
  children,
}) => {
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);

  /**
   * Restore wallet session on app launch
   * Validates WalletConnect session BEFORE setting address to avoid
   * race conditions where isConnected becomes true with a stale address.
   *
   * Also attaches a listener for remote session deletions, and suppresses
   * the harmless "No matching key" errors from the WalletConnect relay.
   */
  useEffect(() => {
    /**
     * Suppress the unhandled "No matching key" promise rejections
     * that come from the WalletConnect relay when it delivers messages
     * for sessions that have already been cleaned up locally.
     * These are harmless — the relay is just catching up.
     */
    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const msg = String(event?.reason?.message ?? event?.reason ?? "");
      if (msg.includes("No matching key") || msg.includes("session topic")) {
        event.preventDefault?.();          // prevent red-box on RN
        (event as any).handled = true;     // Hermes flag
        console.warn("WalletConnect: suppressed stale session relay error");
        return;
      }
    };

    // React Native / Hermes uses the global `onunhandledrejection` handler
    const prev = globalThis.onunhandledrejection;
    globalThis.onunhandledrejection = (event: PromiseRejectionEvent) => {
      onUnhandledRejection(event);
      if (typeof prev === "function") (prev as Function).call(globalThis, event);
    };

    const bootstrap = async () => {
      try {
        const session = await getWalletSession();
        if (!session?.address) {
          // No stored session — user is not connected
          return;
        }

        // ── CRITICAL: Reject sessions not on Volta ──
        // WalletConnect v2 sessions are chain-bound. If the stored session
        // was created on mainnet (eip155:1), ALL transactions will go to
        // mainnet regardless of our config. Force a reconnect on Volta.
        if (session.chainId && session.chainId !== CHAIN_ID && session.chainId !== "eip155:73799") {
          console.warn(
            `WalletConnect: Session on wrong network (${session.chainId}). Clearing to force Volta reconnect.`
          );
          // Try to disconnect the old session cleanly
          if (session.topic) {
            try {
              const client = await initClient();
              await client.disconnect({
                topic: session.topic,
                reason: { code: 6000, message: "Wrong network — switching to Volta" },
              });
            } catch {
              // Old session may already be gone
            }
          }
          await clearWalletSession();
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
              console.log("WalletConnect session restored on Volta Testnet");
              setAddress(session.address);
              setChainId(session.chainId || null);
            } else {
              // Session expired — clear everything
              console.log("WalletConnect session expired, clearing stored data");
              await clearWalletSession();
            }

            // Listen for remote session deletions (e.g. MetaMask disconnects)
            client.on("session_delete", async ({ topic }) => {
              if (topic === session.topic) {
                console.log("WalletConnect: remote session_delete received");
                setAddress(null);
                setChainId(null);
                await clearWalletSession();
              }
            });
          } catch (error) {
            console.warn("Failed to restore WalletConnect session:", error);
            await clearWalletSession();
          }
        } else {
          // No topic stored but address exists — trust the stored address
          setAddress(session.address);
          setChainId(session.chainId || null);
        }
      } catch (error) {
        console.error("Failed to bootstrap wallet:", error);
      } finally {
        setIsInitializing(false);
      }
    };

    void bootstrap();

    return () => {
      // Restore previous handler on unmount
      globalThis.onunhandledrejection = prev;
    };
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

      // Get account prioritizing Volta if multiple chains are returned
      let selectedAccount = allAccounts.find((acc: string) => acc.startsWith(CHAIN_ID));
      if (!selectedAccount) {
        selectedAccount = allAccounts[0];
      }
      const accountParts = selectedAccount.split(":");
      
      if (accountParts.length < 3) {
        throw new Error("Invalid account format from wallet");
      }

      const chainId = `${accountParts[0]}:${accountParts[1]}`; // eip155:1
      const rawAddress = accountParts[2]; // 0xabc...

      if (rawAddress) {
        setAddress(rawAddress);
        setChainId(chainId);
        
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
      setChainId(null);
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
      setChainId(null);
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

  const networkName = getNetworkName(chainId);
  const isOnVolta = chainId === CHAIN_ID || chainId === "eip155:73799";

  const value = useMemo(
    () => ({
      address,
      chainId,
      networkName,
      isOnVolta,
      isConnected: !!address,
      isInitializing,
      isConnecting,
      connect,
      disconnect,
    }),
    [address, chainId, networkName, isOnVolta, isInitializing, isConnecting, connect, disconnect],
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
