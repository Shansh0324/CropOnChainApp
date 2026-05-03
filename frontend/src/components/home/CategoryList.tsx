import React from "react";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const CATEGORIES = [
  { id: 1, name: "Tea", image: require("../../../assets/images/tea.png") },
  { id: 2, name: "Harvest", image: require("../../../assets/images/harvest.png") },
  { id: 3, name: "Wheat", image: require("../../../assets/images/wheat.png") },
  { id: 4, name: "Vegetables", image: require("../../../assets/images/vegetable.png") },
];

export const CategoryList = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Categories</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {CATEGORIES.map((category) => (
          <TouchableOpacity key={category.id} style={styles.categoryItem} activeOpacity={0.8}>
            <View style={styles.iconContainer}>
              <Image source={category.image} style={styles.image} resizeMode="contain" />
            </View>
            <Text style={styles.name}>{category.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontFamily: "MonaSans-SemiBold",
    color: "#fff", 
    marginLeft: "6.5%", 
    marginBottom: 12,
  },
  scrollContent: {
    paddingHorizontal: "6.5%",
    gap: 15,
  },
  categoryItem: {
    alignItems: "center",
    width: 80,
  },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#c1f3a6", 
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    marginBottom: 8,
    overflow: "hidden",
  },
  image: {
    width: "60%",
    height: "60%",
  },
  name: {
    fontSize: 13,
    fontFamily: "MonaSans-Medium",
    color: "#fff", 
    textAlign: "center",
  },
});
