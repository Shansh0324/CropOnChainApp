import React from "react";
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
  ...rest 
}) => {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <TextInput
        style={[
          styles.input,
          error ? styles.inputError : null,
          style,
        ]}
        placeholderTextColor="#999"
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
    fontSize: 14,
    color: "#333",
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontFamily: "MonaSans-Medium",
    color: "#000",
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
