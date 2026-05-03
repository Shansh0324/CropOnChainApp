import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";

export const HomeHeader = () => {
  return (
    <View style={styles.header}>
      <Image
        source={require("../../../assets/images/annaData.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <TouchableOpacity activeOpacity={0.7}>
        <Ionicons name="notifications-outline" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "87%",
    alignSelf: "center",
    height: 60,
  },
  logo: {
    width: 140,
    height: 40,
  },
});
