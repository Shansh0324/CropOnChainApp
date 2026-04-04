import React from "react";
import { Text, TextProps } from "react-native";
import { colors } from "../../theme/colors";
import { fonts } from "../../theme/fonts";

type AppTextProps = TextProps & {
  variant?: "title" | "subtitle" | "body" | "caption";
};

export const AppText: React.FC<AppTextProps> = ({
  children,
  style,
  variant = "body",
  ...rest
}) => {
  let fontSize = 16;
  let color = colors.textPrimary;
  let fontFamily = fonts.regular;

  if (variant === "title") {
    fontSize = 24;
    fontFamily = fonts.bold;
  } else if (variant === "subtitle") {
    fontSize = 18;
    color = colors.textSecondary;
    fontFamily = fonts.medium;
  } else if (variant === "caption") {
    fontSize = 12;
    color = colors.textSecondary;
  }

  return (
    <Text
      style={[{ fontSize, color, fontFamily }, style]}
      {...rest}
    >
      {children}
    </Text>
  );
};

