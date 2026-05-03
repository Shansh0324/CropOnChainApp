import React from "react";
import { View, Text, StyleSheet } from "react-native";

export function CalorieCard() {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.sectionTitle}>Count Your Daily Calories</Text>
      
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Calories</Text>
        
        {/* Semi-circle Gauge */}
        <View style={styles.gaugeWrapper}>
          <View style={styles.gaugeContainer}>
            {/* Background Arch (Light Purple) */}
            <View style={[styles.arch, styles.archBackground]} />
            
            {/* Foreground Arch (Dark/Black) */}
            <View style={[styles.arch, styles.archForeground]} />
            
            {/* Inner Text */}
            <View style={styles.gaugeInner}>
              <Text style={styles.gaugeValue}>1672</Text>
              <Text style={styles.gaugeLabel}>Left</Text>
            </View>
          </View>
          
          {/* Min/Max Labels */}
          <View style={styles.gaugeMinMax}>
            <Text style={styles.gaugeMinMaxText}>0</Text>
            <Text style={styles.gaugeMinMaxText}>100</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 18,
    fontFamily: "MonaSans-SemiBold",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#E9D5FF", // Light purple matching the image
    borderRadius: 24,
    padding: 20,
    height: 220,
    position: "relative",
  },
  cardTitle: {
    fontSize: 16,
    color: "#000",
    fontFamily: "MonaSans-SemiBold",
    position: "absolute",
    top: 20,
    left: 20,
  },
  gaugeWrapper: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 40,
  },
  gaugeContainer: {
    width: 220,
    height: 110,
    position: "relative",
    overflow: "hidden",
  },
  arch: {
    width: 220,
    height: 220, // Full circle height
    borderRadius: 110,
    borderWidth: 24,
    position: "absolute",
    top: 0,
    left: 0,
    borderBottomWidth: 0,
  },
  archBackground: {
    borderColor: "#D8B4FE", // Slightly darker purple for track
    transform: [{ rotate: "0deg" }], // It's just a half circle, so we keep it as is, but we hide bottom half by parent height
  },
  archForeground: {
    borderColor: "#111111", // Black progress
    borderBottomColor: "transparent",
    borderRightColor: "transparent",
    transform: [{ rotate: "45deg" }], // Rotate to show progress
  },
  gaugeInner: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  gaugeValue: {
    fontSize: 28,
    color: "#000",
    fontFamily: "MonaSans-Bold",
  },
  gaugeLabel: {
    fontSize: 14,
    color: "#444",
    fontFamily: "MonaSans-Medium",
  },
  gaugeMinMax: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: 260,
    marginTop: 8,
  },
  gaugeMinMaxText: {
    fontSize: 12,
    color: "#444",
    fontFamily: "MonaSans-Medium",
  },
});
