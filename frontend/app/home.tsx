import { Ionicons } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useWallet } from "../src/hooks/useWallet";

export default function HomeScreen() {
  const router = useRouter();
  const { isConnected, disconnect } = useWallet();

  // Load custom fonts
  const [fontsLoaded] = useFonts({
    "MonaSans-Bold": require("../assets/fonts/MonaSans-Bold.ttf"),
    "MonaSans-SemiBold": require("../assets/fonts/MonaSans-SemiBold.ttf"),
    "MonaSans-Medium": require("../assets/fonts/MonaSans-Medium.ttf"),
  });

  // Must call all hooks before any conditional returns
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!isConnected) {
      router.replace("/get-started");
    }
  }, [isConnected, router]);

  const handleDisconnect = async () => {
    await disconnect();
  };

  if (!isConnected || !fontsLoaded) {
    return null;
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Agropulse</Text>
        <TouchableOpacity onPress={handleDisconnect}>
          <Image
            source={require("../assets/images/hamburger.png")}
            style={styles.hamburger}
            resizeMode="contain"
            className="rotate-180"
          />
        </TouchableOpacity>
      </View>
      <View style={styles.separator} />

      {/* Card Grid */}
      <View style={styles.content}>
        {/* Top Row - Two Cards */}
        <View style={styles.topRow}>
          {/* Register Crops Card */}
          <TouchableOpacity style={styles.cardSmall} activeOpacity={0.8}>
            <View style={styles.cardContent}>
              <Text style={styles.cardSubtitle}>Make the world know{'\n'}about your potential</Text>
              <Text style={styles.cardTitle}>Register{'\n'}Crops</Text>
            </View>
            <View style={styles.iconButton}>
              <Ionicons name="arrow-forward" size={20} color="#000" />
            </View>
          </TouchableOpacity>

          {/* Empty Card */}
          <TouchableOpacity style={styles.cardSmall} activeOpacity={0.8}>
            <View style={styles.iconButton}>
              <Ionicons name="arrow-forward" size={20} color="#000" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Bottom Card - Large */}
        <TouchableOpacity style={styles.cardLarge} activeOpacity={0.8}>
          <View style={styles.iconButton}>
            <Ionicons name="arrow-forward" size={20} color="#000" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} activeOpacity={0.7}>
          <Ionicons name="home" size={24} color="#000" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} activeOpacity={0.7}>
          <Ionicons name="search" size={24} color="#000" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} activeOpacity={0.7}>
          <Ionicons name="person" size={24} color="#000" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#c1f3a6",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "87%",
    alignSelf: "center",
    height: 60,
  },
  headerTitle: {
    fontSize: 25,
    fontWeight: "600",
    color: "#000",
    fontFamily: "MonaSans-Medium",
  },
  hamburger: {
    width: 28,
    height: 28,
  },
  separator: {
    height: 1.5,
    backgroundColor: "#333333",
    width: "87%",
    alignSelf: "center",
    marginBottom: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
    gap: 15,
  },
  topRow: {
    flexDirection: "row",
    gap: 15,
    height: 140,
  },
  cardSmall: {
    flex: 1,
    backgroundColor: "#2d2d2d",
    borderRadius: 20,
    padding: 18,
    justifyContent: "space-between",
  },
  cardLarge: {
    backgroundColor: "#2d2d2d",
    borderRadius: 20,
    padding: 18,
    height: 120,
    justifyContent: "flex-end",
    alignItems: "flex-end",
  },
  cardContent: {
    flex: 1,
    justifyContent: "flex-start",
  },
  cardSubtitle: {
    fontSize: 11,
    color: "#fff",
    fontFamily: "MonaSans-Medium",
    lineHeight: 14,
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 20,
    color: "#fff",
    fontFamily: "MonaSans-SemiBold",
    lineHeight: 24,
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "flex-end",
  },
  bottomNav: {
    flexDirection: "row",
    backgroundColor: "#E8F5DC",
    paddingVertical: 16,
    paddingHorizontal: 40,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 30,
    justifyContent: "space-around",
    alignItems: "center",
  },
  navItem: {
    padding: 8,
  },
});


