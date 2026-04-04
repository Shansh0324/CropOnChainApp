import React, { useState } from "react";
import { 
  StyleSheet, 
  Text, 
  TextInput, 
  TextInputProps, 
  View 
} from "react-native";

interface InputFieldProps extends TextInputProps {
  label?: string;
  error?: string;
}

export const InputField: React.FC<InputFieldProps> = ({ 
  label, 
  error, 
  style, 
  onFocus,
  onBlur,
  ...rest 
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <TextInput
        style={[
          styles.input,
          isFocused && styles.inputFocused,
          error ? styles.inputError : null,
          style,
        ]}
        placeholderTextColor="#999"
        onFocus={(e) => {
          setIsFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          onBlur?.(e);
        }}
        {...rest}
      />
      
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: "100%",
  },
  label: {
    fontFamily: "MonaSans-SemiBold",
    fontSize: 13,
    color: "#555",
    marginBottom: 6,
    marginLeft: 4,
  },
  input: {
    backgroundColor: "#F9F9F9",
    borderWidth: 1.5,
    borderColor: "#EAEAEA",
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    fontFamily: "MonaSans-Medium",
    color: "#111",
  },
  inputFocused: {
    borderColor: "#4ADE80", // Green highlight for focused inputs
    backgroundColor: "#FFF",
    shadowColor: "#4ADE80",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  inputError: {
    borderColor: "#FF3B30",
    backgroundColor: "#FFF0F0",
  },
  errorText: {
    color: "#FF3B30",
    fontSize: 12,
    fontFamily: "MonaSans-Medium",
    marginTop: 4,
    marginLeft: 4,
  },
});
