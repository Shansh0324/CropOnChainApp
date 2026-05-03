import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export function MacroCards() {
  return (
    <View style={styles.container}>
      {/* Carbs Card */}
      <View style={[styles.card, { backgroundColor: "#FDE047" }]}>
        <View style={styles.iconContainer}>
           <Ionicons name="leaf-outline" size={20} color="#000" />
        </View>
        <Text style={styles.cardTitle}>Carbs</Text>
        <View style={styles.progressBarBg}>
           <View style={[styles.progressBarFg, { width: "70%" }]} />
        </View>
        <View style={styles.progressTextRow}>
           <Text style={styles.progressTextLeft}>140g</Text>
           <Text style={styles.progressTextRight}>200g</Text>
        </View>
      </View>
      
      {/* Protein Card */}
      <View style={[styles.card, { backgroundColor: "#4ADE80" }]}>
        <View style={styles.iconContainer}>
           <Ionicons name="egg-outline" size={20} color="#000" />
        </View>
        <Text style={styles.cardTitle}>Protein</Text>
        <View style={styles.progressBarBg}>
           <View style={[styles.progressBarFg, { width: "50%" }]} />
        </View>
        <View style={styles.progressTextRow}>
           <Text style={styles.progressTextLeft}>60g</Text>
           <Text style={styles.progressTextRight}>120g</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginBottom: 24,
    gap: 16,
  },
  card: {
    flex: 1,
    borderRadius: 24,
    padding: 20,
    height: 160,
    justifyContent: "flex-end",
    position: "relative",
  },
  iconContainer: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 16,
    color: "#000",
    fontFamily: "MonaSans-SemiBold",
    marginBottom: 12,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: "rgba(0,0,0,0.1)",
    borderRadius: 3,
    marginBottom: 8,
  },
  progressBarFg: {
    height: 6,
    backgroundColor: "#000",
    borderRadius: 3,
  },
  progressTextRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  progressTextLeft: {
    fontSize: 12,
    color: "#000",
    fontFamily: "MonaSans-SemiBold",
  },
  progressTextRight: {
    fontSize: 12,
    color: "#444",
    fontFamily: "MonaSans-Medium",
  },
});
