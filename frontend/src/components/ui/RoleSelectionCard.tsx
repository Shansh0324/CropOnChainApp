import React, { useEffect } from "react";
import { StyleSheet, Text, TouchableWithoutFeedback, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolateColor,
} from "react-native-reanimated";

interface RoleSelectionCardProps {
  icon: string;
  title: string;
  description: string;
  isActive: boolean;
  onPress: () => void;
  colorHex?: string; // E.g. "#4ADE80" for Farmer (Green), "#60A5FA" for Buyer (Blue)
}

export const RoleSelectionCard: React.FC<RoleSelectionCardProps> = ({
  icon,
  title,
  description,
  isActive,
  onPress,
  colorHex = "#000",
}) => {
  const scale = useSharedValue(1);
  const activeAnim = useSharedValue(isActive ? 1 : 0);

  useEffect(() => {
    activeAnim.value = withTiming(isActive ? 1 : 0, { duration: 250 });
  }, [isActive]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      borderColor: interpolateColor(
        activeAnim.value,
        [0, 1],
        ["#EAEAEA", colorHex]
      ),
      backgroundColor: interpolateColor(
        activeAnim.value,
        [0, 1],
        ["#FFFFFF", `${colorHex}10`] // 10% opacity tint
      ),
    };
  });

  return (
    <TouchableWithoutFeedback
      onPressIn={() => (scale.value = withSpring(0.97))}
      onPressOut={() => (scale.value = withSpring(1))}
      onPress={onPress}
    >
      <Animated.View style={[styles.card, animatedStyle]}>
        <View style={[styles.iconContainer, isActive && { backgroundColor: colorHex }]}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
        </View>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
  },
  iconContainer: {
    marginRight: 16,
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#F0F0F0",
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    fontSize: 24,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontFamily: "MonaSans-Bold",
    fontSize: 18,
    color: "#111",
    marginBottom: 4,
  },
  description: {
    fontFamily: "MonaSans-Medium",
    color: "#666",
    fontSize: 13,
    lineHeight: 18,
  },
});
