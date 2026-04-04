import React from "react";
import {
    ActivityIndicator,
    GestureResponderEvent,
    Pressable,
    PressableProps,
    StyleSheet,
    ViewStyle,
} from "react-native";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { AppText } from "./AppText";

type PrimaryButtonProps = PressableProps & {
  label: string;
  loading?: boolean;
  variant?: "primary" | "secondary";
  style?: ViewStyle;
  onPress?: (event: GestureResponderEvent) => void;
};

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  label,
  loading,
  variant = "primary",
  style,
  disabled,
  ...rest
}) => {
  const backgroundColor =
    variant === "primary" ? colors.primary : "transparent";

  const borderColor =
    variant === "primary" ? "transparent" : colors.border;

  const textColor =
    variant === "primary" ? colors.textPrimary : colors.textSecondary;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor,
          borderColor,
          opacity: disabled || loading ? 0.6 : pressed ? 0.8 : 1,
        },
        style,
      ]}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <AppText
          variant="subtitle"
          style={{ color: textColor, textAlign: "center" }}
        >
          {label}
        </AppText>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});

