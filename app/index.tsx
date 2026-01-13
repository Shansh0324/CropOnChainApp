import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { AppText } from "../src/components/ui/AppText";
import { ConnectWalletModal } from "../src/components/wallet/ConnectWalletModal";
import { useWallet } from "../src/hooks/useWallet";
import { colors } from "../src/theme/colors";
import { spacing } from "../src/theme/spacing";

export default function Index() {
  const router = useRouter();
  const { isConnected, isInitializing, connect, isConnecting } =
    useWallet();
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (isInitializing) return;

    if (isConnected) {
      router.replace("/home");
    } else {
      setShowModal(true);
    }
  }, [isConnected, isInitializing, router]);

  const handleConnect = async () => {
    try {
      await connect();
      // connect will set state if successful, which will navigate to /home
      setShowModal(false);
    } catch {
      // keep modal open; user can retry or cancel
    }
  };

  const handleNotNow = () => {
    setShowModal(false);
  };

  return (
    <View style={styles.container}>
      <AppText variant="title" style={styles.brand}>
        CropOnChain
      </AppText>
      <AppText
        variant="subtitle"
        style={styles.subtitle}
      >
        Web3-native crop management, powered by MetaMask.
      </AppText>

      <ConnectWalletModal
        visible={showModal}
        onConnect={handleConnect}
        onNotNow={handleNotNow}
        loading={isConnecting}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    marginBottom: spacing.sm,
  },
  subtitle: {
    textAlign: "center",
    color: colors.textSecondary,
  },
});

