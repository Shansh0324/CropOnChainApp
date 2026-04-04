import React from "react";
import { StyleSheet, Text, TouchableOpacity, TouchableOpacityProps, View } from "react-native";

interface RoleSelectionCardProps extends TouchableOpacityProps {
  icon: string;
  title: string;
  description: string;
  isActive: boolean;
}

export const RoleSelectionCard: React.FC<RoleSelectionCardProps> = ({
  icon,
  title,
  description,
  isActive,
  ...rest
}) => {
  return (
    <TouchableOpacity
      style={[styles.card, isActive && styles.cardActive]}
      activeOpacity={0.8}
      {...rest}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#EAEAEA",
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
  },
  cardActive: {
    borderColor: "#000",
    backgroundColor: "#F9F9F9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  iconContainer: {
    marginRight: 16,
  },
  icon: {
    fontSize: 32,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontFamily: "MonaSans-SemiBold",
    fontSize: 18,
    color: "#000",
    marginBottom: 4,
  },
  description: {
    fontFamily: "MonaSans-Medium",
    color: "#666",
    fontSize: 13,
    lineHeight: 18,
  },
});
