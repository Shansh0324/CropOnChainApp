import React, { useEffect } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, usePathname } from "expo-router";
import Animated, { useAnimatedStyle, useSharedValue, withTiming, Easing } from "react-native-reanimated";

const TABS = [
  { name: "home", path: "/home", icon: "home-outline", activeIcon: "home" },
  { name: "register", path: "/register-crop", icon: "document-text-outline", activeIcon: "document-text" },
  { name: "transfer", path: "/transfer-ownership", icon: "swap-horizontal-outline", activeIcon: "swap-horizontal" },
  { name: "search", path: "/search-crop", icon: "search-outline", activeIcon: "search" },
  { name: "settings", path: "/user-profile", icon: "settings-outline", activeIcon: "settings" },
];

const ITEM_WIDTH = 56;
const ITEM_GAP = 8;
const ITEM_TOTAL = ITEM_WIDTH + ITEM_GAP;

export function NewBottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  
  const translateX = useSharedValue(0);

  useEffect(() => {
    const activeIndex = TABS.findIndex(tab => tab.path === pathname);
    if (activeIndex !== -1) {
      translateX.value = withTiming(activeIndex * ITEM_TOTAL, {
        duration: 250,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      });
    }
  }, [pathname]);

  const animatedIndicatorStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  return (
    <View style={styles.container}>
      <View style={styles.navBar}>
        <Animated.View style={[styles.activeIndicator, animatedIndicatorStyle]} />
        
        {TABS.map((tab, index) => {
          const isActive = pathname === tab.path;
          return (
            <TouchableOpacity 
              key={tab.name}
              style={styles.iconContainer} 
              onPress={() => {
                if (pathname !== tab.path) {
                  router.push(tab.path as any);
                }
              }}
              activeOpacity={0.7}
            >
              <Ionicons 
                name={(isActive ? tab.activeIcon : tab.icon) as any} 
                size={24} 
                color={isActive ? "#fff" : "#aaa"} 
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  navBar: {
    flexDirection: "row",
    backgroundColor: "#222222",
    borderRadius: 36,
    padding: 8,
    gap: 8,
    alignItems: "center",
    position: "relative",
    borderWidth: 1,
    borderColor: "#333",
  },
  activeIndicator: {
    position: "absolute",
    top: 8,
    left: 8,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FF5A1F", // Orange like in the image
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
});
