import React, { useRef, useState, useEffect } from "react";
import { View, TextInput, StyleSheet, Keyboard } from "react-native";
import Animated, { useAnimatedStyle, withTiming, interpolateColor } from "react-native-reanimated";

interface OTPInputProps {
  length?: number;
  value: string;
  theme?: "light" | "dark";
  onChange: (value: string) => void;
}

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

export const OTPInput: React.FC<OTPInputProps> = ({ length = 6, value, theme = "light", onChange }) => {
  const inputs = useRef<TextInput[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const handleFocus = (index: number) => {
    setFocusedIndex(index);
  };

  const handleBlur = () => {
    setFocusedIndex(null);
  };

  const handleChangeText = (text: string, index: number) => {
    const newValue = value.split("");
    
    // Handle paste or full text replacement if length > 1
    if (text.length > 1) {
      const pasteText = text.replace(/[^0-9]/g, "").slice(0, length);
      onChange(pasteText);
      if (pasteText.length === length) {
        inputs.current[length - 1]?.focus();
      } else {
        inputs.current[pasteText.length]?.focus();
      }
      return;
    }

    // Normal single character entry
    newValue[index] = text.replace(/[^0-9]/g, "");
    const latestValue = newValue.join("").slice(0, length);
    onChange(latestValue);

    // Auto-advance
    if (text && index < length - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === "Backspace" && !value[index] && index > 0) {
      inputs.current[index - 1]?.focus();
      const newValue = value.split("");
      newValue[index - 1] = "";
      onChange(newValue.join(""));
    }
  };

  const isDark = theme === "dark";

  return (
    <View style={styles.container}>
      {Array(length)
        .fill(0)
        .map((_, index) => {
          const isFocused = focusedIndex === index;
          const isFilled = !!value[index];

          return (
            <View key={index} style={styles.inputWrapper}>
              <TextInput
                ref={(ref) => {
                  if (ref) inputs.current[index] = ref;
                }}
                style={[
                  styles.input,
                  isDark && styles.inputDark,
                  isFocused && (isDark ? styles.inputFocusedDark : styles.inputFocused),
                  isFilled && !isFocused && (isDark ? styles.inputFilledDark : styles.inputFilled),
                ]}
                keyboardAppearance={isDark ? "dark" : "default"}
                keyboardType="number-pad"
                maxLength={1}
                value={value[index] || ""}
                onFocus={() => handleFocus(index)}
                onBlur={handleBlur}
                onChangeText={(text) => handleChangeText(text, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                caretHidden
              />
            </View>
          );
        })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    columnGap: 10,
    width: "100%",
    height: 60,
    marginVertical: 20,
  },
  inputWrapper: {
    width: 48,
    height: 56,
  },
  input: {
    width: 48,
    height: 56,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#EAEAEA",
    backgroundColor: "#F9F9F9",
    textAlign: "center",
    fontSize: 24,
    fontFamily: "MonaSans-SemiBold",
    color: "#111",
  },
  inputDark: {
    borderColor: "#185B68",
    backgroundColor: "#2B525B",
    color: "#FFF",
  },
  inputFocused: {
    borderColor: "#000",
    backgroundColor: "#FFF",
  },
  inputFocusedDark: {
    borderColor: "#4ADE80",
    backgroundColor: "#3A6E78",
  },
  inputFilled: {
    borderColor: "#CCC",
    backgroundColor: "#FFF",
  },
  inputFilledDark: {
    borderColor: "#7D999F",
    backgroundColor: "#1C434C",
  },
});
