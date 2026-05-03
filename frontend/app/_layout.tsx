// Polyfills for WalletConnect v2 in React Native
import "react-native-get-random-values";
import "text-encoding";

import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "./globals.css";
import { WalletProvider } from "../src/hooks/useWallet";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <WalletProvider>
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
      </WalletProvider>
    </SafeAreaProvider>
  );
}
