import React, { useEffect, useRef } from "react";
import {
  Animated,
  Modal,
  StyleSheet,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { AppText } from "../ui/AppText";
import { PrimaryButton } from "../ui/PrimaryButton";

type Props = {
  visible: boolean;
  onConnect: () => void;
  onNotNow: () => void;
  loading?: boolean;
};

export const ConnectWalletModal: React.FC<Props> = ({
  visible,
  onConnect,
  onNotNow,
  loading,
}) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      opacity.setValue(0);
      scale.setValue(0.9);
    }
  }, [visible, opacity, scale]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <View style={styles.backdrop}>
        <Animated.View
          style={[
            styles.card,
            {
              opacity,
              transform: [{ scale }],
            },
          ]}
        >
          <View style={styles.iconContainer}>
            <MaterialCommunityIcons
              name="wallet"
              size={44}
              color={colors.primary}
            />
          </View>

          <AppText variant="title" style={styles.title}>
            Connect your MetaMask Wallet
          </AppText>
          <AppText variant="body" style={styles.description}>
            To continue, please connect your wallet.
          </AppText>

          <View style={styles.buttonGroup}>
            <PrimaryButton
              label="Connect MetaMask"
              onPress={onConnect}
              loading={loading}
            />
            <PrimaryButton
              label="Not now"
              variant="secondary"
              onPress={onNotNow}
              style={{ marginTop: spacing.sm }}
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  card: {
    width: "100%",
    borderRadius: 24,
    backgroundColor: colors.surface,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 999,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  icon: {
    width: 44,
    height: 44,
  },
  title: {
    marginBottom: spacing.sm,
  },
  description: {
    marginBottom: spacing.xl,
    color: colors.textSecondary,
  },
  buttonGroup: {},
});

