import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export const ActionCards = () => {
  const router = useRouter();

  return (
    <View style={styles.content}>
      {/* Top Row - Two Cards */}
      <View style={styles.topRow}>
        {/* Register Crops Card */}
        <TouchableOpacity style={styles.cardSmall} activeOpacity={0.8} onPress={() => router.push("/register-crop")}>
          <View style={styles.cardContent}>
            <Text style={styles.cardSubtitle}>Make the world know{'\n'}about your potential</Text>
            <Text style={styles.cardTitle}>Register{'\n'}Crops</Text>
          </View>
          <View style={styles.iconButton}>
            <Ionicons name="arrow-forward" size={20} color="#000" />
          </View>
        </TouchableOpacity>

        {/* Transfer Ownership Card */}
        <TouchableOpacity style={styles.cardSmall} activeOpacity={0.8} onPress={() => router.push("/transfer-ownership")}>
          <View style={styles.cardContent}>
            <Text style={styles.cardSubtitle}>Pass ownership{'\n'}securely</Text>
            <Text style={styles.cardTitle}>Transfer{'\n'}Crop</Text>
          </View>
          <View style={styles.iconButton}>
            <Ionicons name="arrow-forward" size={20} color="#000" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Bottom Card - Large */}
      <TouchableOpacity style={styles.cardLarge} activeOpacity={0.8} onPress={() => router.push("/search-crop")}>
        <View style={styles.cardContent}>
          <Text style={styles.cardSubtitle}>Track provenance and details</Text>
          <Text style={styles.cardTitle}>Search & View{'\n'}Crops</Text>
        </View>
        <View style={styles.iconButton}>
          <Ionicons name="search" size={20} color="#000" />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: "6.5%",
    marginBottom: 20,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    height: 140,
    marginBottom: 15,
    gap: 15
  },
  cardSmall: {
    flex: 1,
    backgroundColor: "#2d2d2d",
    borderRadius: 20,
    padding: 18,
    justifyContent: "space-between",
    // marginHorizontal: 7.5,
  },
  cardLarge: {
    backgroundColor: "#2d2d2d",
    borderRadius: 20,
    padding: 18,
    height: 120,
    justifyContent: "flex-end",
    alignItems: "flex-end",
    flexDirection: "row",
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
});
