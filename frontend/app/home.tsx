import { useFonts } from "expo-font";
import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionCards } from "../src/components/home/ActionCards";
import { BottomNav } from "../src/components/home/BottomNav";
import { CategoryList } from "../src/components/home/CategoryList";
import { HomeHeader } from "../src/components/home/HomeHeader";
import { SearchBar } from "../src/components/home/SearchBar";
import { useWallet } from "../src/hooks/useWallet";

export default function HomeScreen() {
  const { isConnected } = useWallet();
  const insets = useSafeAreaInsets();

  // Load custom fonts
  const [fontsLoaded] = useFonts({
    "MonaSans-Bold": require("../assets/fonts/MonaSans-Bold.ttf"),
    "MonaSans-SemiBold": require("../assets/fonts/MonaSans-SemiBold.ttf"),
    "MonaSans-Medium": require("../assets/fonts/MonaSans-Medium.ttf"),
  });

  if (!isConnected || !fontsLoaded) {
    return null;
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <HomeHeader />
      
      <View style={styles.separator} />
      
      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.spacer} />
        
        <SearchBar />
        
        <CategoryList />
        
        <ActionCards />
      </ScrollView>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D1F29",
  },
  separator: {
    height: 1.5,
    backgroundColor: "#333333",
    width: "87%",
    alignSelf: "center",
    marginBottom: 8,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContentContainer: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  spacer: {
    height: 12,
  },
});
