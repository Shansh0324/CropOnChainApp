import { useFonts } from "expo-font";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Image, ImageBackground, StyleSheet, Text, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BlackButton } from "../src/components/ui/BlackButton";
import { ConnectWalletModal } from "../src/components/wallet/ConnectWalletModal";
import { useWallet } from "../src/hooks/useWallet";
import { API_URL } from "../src/config/api";

export default function GetStarted() {
  const router = useRouter();
  const { isConnected, connect, isConnecting, address } = useWallet();
  const [showModal, setShowModal] = useState(false);

  // Load custom fonts
  const [fontsLoaded] = useFonts({
    "MonaSans-Bold": require("../assets/fonts/MonaSans-Bold.ttf"),
    "MonaSans-SemiBold": require("../assets/fonts/MonaSans-SemiBold.ttf"),
    "MonaSans-Medium": require("../assets/fonts/MonaSans-Medium.ttf"),
  });

  useEffect(() => {
    let active = true;

    const checkVerification = async () => {
      if (!isConnected || !address) return;

      try {
        console.log(`GetStarted: Checking verification for ${address}`);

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
        console.log("GetStarted: Web3 Login -", response.status, data);

        if (active) {
          if (response.ok && data.verified) {
            // Persist tokens so authenticated API calls work
            if (data.accessToken && data.refreshToken) {
              await AsyncStorage.multiSet([
                ["accessToken", data.accessToken],
                ["refreshToken", data.refreshToken],
                ["user", JSON.stringify(data.user)],
              ]);
            }
            console.log("GetStarted: User verified → /home");
            router.replace("/home");
          } else {
            console.log("GetStarted: User needs onboarding → /language");
            router.replace("/language");
          }
        }
      } catch (err) {
        console.error("GetStarted: API call failed:", err);
        // Network error — user just connected their wallet, send them to onboarding
        // so they can fill out their profile (don't leave them stuck here)
        if (active) router.replace("/language");
      }
    };

    checkVerification();

    return () => {
      active = false;
    };
  }, [isConnected, address, router]);

  const handleGetStarted = () => {
    setShowModal(true);
  };

  const handleConnect = async () => {
    try {
      await connect();
      setShowModal(false);
    } catch {
      // keep modal open
    }
  };

  const handleNotNow = () => {
    setShowModal(false);
  };

  // Don't render until fonts are loaded
  if (!fontsLoaded) {
    return null;
  }

  return (
    <ImageBackground
      source={require("../assets/images/get-started-bg.jpg")}
      style={styles.container}
      resizeMode="cover"
    >
      {/* Title and Description */}
      <View style={styles.textContainer}>
        <Text style={styles.title}>Agropulse</Text>
        <Text style={styles.description}>
          Modern and trusted way to sell crops at valued price
        </Text>
      </View>

      {/* Logo */}
      <Image
        source={require("../assets/images/logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      {/* Get Started Button */}
      <BlackButton label="Get Started" onPress={handleGetStarted} />

      {/* Connect Wallet Modal */}
      <ConnectWalletModal
        visible={showModal}
        onConnect={handleConnect}
        onNotNow={handleNotNow}
        loading={isConnecting}
      />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  textContainer: {
    position: "absolute",
    top: 100,
    alignSelf: "center",
    alignItems: "center",
    paddingHorizontal: 30,
    zIndex: 2,
  },
  logo: {
    width: 280,
    height: 280,
  },
  title: {
    fontSize: 48,
    // fontWeight: "700",
    color: "#000000",
    letterSpacing: 0.5,
    fontFamily: "MonaSans-Medium",
    marginBottom: 12,
    textAlign: "center",
  },
  description: {
    fontSize: 16.5,
    color: "#000000",
    opacity: 0.9,
    fontFamily: "MonaSans-Medium",
    textAlign: "center",
    lineHeight: 24,
  },
});
