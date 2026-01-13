// Polyfills for WalletConnect v2 in React Native
import "react-native-get-random-values";
import "text-encoding";

import { Stack } from "expo-router";
import "./globals.css";
import { WalletProvider } from "../src/hooks/useWallet";

export default function RootLayout() {
  return (
    <WalletProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: "transparent",
          },
        }}
      />
    </WalletProvider>
  );
}
