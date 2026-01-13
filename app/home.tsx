import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { AppText } from "../src/components/ui/AppText";
import { PrimaryButton } from "../src/components/ui/PrimaryButton";
import { useWallet } from "../src/hooks/useWallet";
import { colors } from "../src/theme/colors";
import { spacing } from "../src/theme/spacing";
import { shortenAddress } from "../src/utils/shortenAddress";

export default function HomeScreen() {
  const router = useRouter();
  const { address, isConnected, disconnect } = useWallet();

  useEffect(() => {
    if (!isConnected) {
      router.replace("/");
    }
  }, [isConnected, router]);

  if (!isConnected) {
    return null;
  }

  return (
    <View style={styles.container}>
      <AppText variant="title" style={styles.title}>
        Welcome to CropOnChain
      </AppText>
      <AppText
        variant="subtitle"
        style={styles.subtitle}
      >
        Connected wallet
      </AppText>
      <View style={styles.addressPill}>
        <AppText variant="body">
          {shortenAddress(address ?? "")}
        </AppText>
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          label="Disconnect"
          variant="secondary"
          onPress={disconnect}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
  },
  title: {
    marginBottom: spacing.sm,
  },
  subtitle: {
    marginBottom: spacing.lg,
  },
  addressPill: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  footer: {
    position: "absolute",
    left: spacing.xl,
    right: spacing.xl,
    bottom: spacing.xl + 8,
  },
});

