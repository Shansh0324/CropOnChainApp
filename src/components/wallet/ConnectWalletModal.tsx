import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Modal,
  Pressable,
  Image as RNImage,
  Text as RNText,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { spacing } from "../../theme/spacing";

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
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={[styles.backdrop, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>

        {/* ✅ HEADER */}
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={onNotNow} hitSlop={12}>
            <Ionicons name="arrow-back" size={28} color="#111" />
          </Pressable>
        </View>

        {/* ✅ BODY */}
        <View style={styles.body}>
          <View style={styles.topSection}>
            <RNText style={styles.title}>Begin with us!</RNText>
            <RNText style={styles.description}>
              Protect the real value of your crop with us
            </RNText>

            <RNImage
              source={require("../../../assets/images/metamask.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <View style={styles.bottomSection}>
            <Pressable
              style={[styles.connectButton, loading && { opacity: 0.7 }]}
              onPress={onConnect}
              disabled={loading}
            >
              <RNText style={styles.buttonText}>
                {loading ? "Connecting..." : "Connect to MetaMask"}
              </RNText>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "#c1f3a6",
  },

  header: {
    height: 70,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },

  backButton: {
    height: 44,
    width: 44,
    borderRadius: 22,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },

  body: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: "space-between",
  },

  topSection: {
    alignItems: "center",
    marginTop: 10,
  },

  bottomSection: {
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
    marginBottom: 60,
  },

  title: {
    fontSize: 35,
    // fontWeight: "700",
    color: "#000",
    textAlign: "center",
    marginBottom: 4,
    fontFamily: "MonaSans-Medium",
  },

  description: {
    fontSize: 16.5,
    color: "#000",
    opacity: 0.8,
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: spacing.md,
    fontFamily: "MonaSans-Medium",
  },

  logo: {
    width: 380,
    height: 380,
    marginTop: spacing.lg,
  },

  connectButton: {
    width: "90%",
    height: 55,
    backgroundColor: "#000000",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
  },

  buttonText: {
    fontSize: 18,
    // fontWeight: "600",
    color: "#fff",
    letterSpacing: 0.5,
    fontFamily: "MonaSans-Medium",
  },
});
