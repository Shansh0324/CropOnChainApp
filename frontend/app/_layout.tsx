// Polyfills for WalletConnect v2 in React Native
import "react-native-get-random-values";
import "text-encoding";

// ─── MONKEY PATCH CONSOLE TO SUPPRESS WALLETCONNECT RELAY ERRORS ───
const originalConsoleError = console.error;
console.error = (...args) => {
  if (typeof args[0] === 'string' && args[0].includes('onRelayMessage')) return;
  if (args[0] && args[0].msg && typeof args[0].msg === 'string' && args[0].msg.includes('onRelayMessage')) return;
  originalConsoleError(...args);
};

if ((console as any).level) {
  const originalConsoleLevel = (console as any).level;
  (console as any).level = (...args: any[]) => {
    if (typeof args[0] === 'string' && args[0].includes('onRelayMessage')) return;
    if (args[0] && args[0].msg && typeof args[0].msg === 'string' && args[0].msg.includes('onRelayMessage')) return;
    originalConsoleLevel(...args);
  };
}
// ──────────────────────────────────────────────────────────────────

import { Stack, usePathname } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { View } from "react-native";
import "./globals.css";
import { WalletProvider } from "../src/hooks/useWallet";
import { NewBottomNav } from "../src/components/home/new_ui/NewBottomNav";

export default function RootLayout() {
  const pathname = usePathname();

  // Screens that should display the global bottom navigation
  const showBottomNav = [
    "/home",
    "/register-crop",
    "/transfer-ownership",
    "/search-crop",
    "/user-profile"
  ].includes(pathname);

  return (
    <SafeAreaProvider>
      <WalletProvider>
        <View style={{ flex: 1, backgroundColor: "#111111" }}>
          <Stack
            screenOptions={{
              headerShown: false,
              animation: "slide_from_right", // Swipe from right transition
              animationTypeForReplace: "push", // Force slide animation even for router.replace
              contentStyle: {
                backgroundColor: "transparent",
              },
            }}
          />
          {showBottomNav && <NewBottomNav />}
        </View>
      </WalletProvider>
    </SafeAreaProvider>
  );
}
