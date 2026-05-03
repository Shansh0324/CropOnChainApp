import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";

export const BottomNav = () => {
  const router = useRouter();

  return (
    <View style={styles.bottomNav}>
      <TouchableOpacity style={styles.navItem} activeOpacity={0.7} onPress={() => router.push("/home")}>
        <Ionicons name="home" size={24} color="#000" />
      </TouchableOpacity>
      <TouchableOpacity style={styles.navItem} activeOpacity={0.7} onPress={() => router.push("/search-crop")}>
        <Ionicons name="search" size={24} color="#000" />
      </TouchableOpacity>
      <TouchableOpacity style={styles.navItem} activeOpacity={0.7} onPress={() => router.push("/user-profile")}>
        <Ionicons name="person" size={24} color="#000" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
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
