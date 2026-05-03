import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useWallet } from "../src/hooks/useWallet";
import { transferOwnership, transferOwnershipWithName } from "../src/services/web3";

export default function TransferOwnershipScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { address } = useWallet();

  const [cropId, setCropId] = useState("");
  const [newOwnerAddress, setNewOwnerAddress] = useState("");
  const [newOwnerName, setNewOwnerName] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);

  const handleTransfer = async () => {
    if (!address) {
      Alert.alert("Error", "Please connect your wallet first.");
      return;
    }

    if (!cropId || isNaN(Number(cropId))) {
      Alert.alert("Error", "Please enter a valid numeric Crop ID");
      return;
    }

    if (!newOwnerAddress || newOwnerAddress.length !== 42 || !newOwnerAddress.startsWith("0x")) {
      Alert.alert("Error", "Please enter a valid 0x wallet address");
      return;
    }

    setIsLoading(true);

    try {
      let txHash;
      if (newOwnerName.trim().length > 0) {
        txHash = await transferOwnershipWithName(Number(cropId), newOwnerAddress, newOwnerName);
      } else {
        txHash = await transferOwnership(Number(cropId), newOwnerAddress);
      }

      Alert.alert("Success", `Ownership transferred!\nTx: ${txHash}`);
      router.back();
    } catch (error: any) {
      console.error(error);
      Alert.alert("Error", error.message || "Failed to transfer ownership");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Transfer Ownership</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.formCard}>
            
            <Text style={styles.label}>Crop ID</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 1"
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={cropId}
              onChangeText={setCropId}
            />

            <Text style={styles.label}>New Owner Address</Text>
            <TextInput
              style={styles.input}
              placeholder="0x..."
              placeholderTextColor="#999"
              autoCapitalize="none"
              autoCorrect={false}
              value={newOwnerAddress}
              onChangeText={setNewOwnerAddress}
            />

            <Text style={styles.label}>New Owner Name (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Acme Corp"
              placeholderTextColor="#999"
              value={newOwnerName}
              onChangeText={setNewOwnerName}
            />

            <TouchableOpacity 
              style={[styles.submitButton, isLoading && styles.submitButtonDisabled]} 
              onPress={handleTransfer}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>Transfer Crop</Text>
              )}
            </TouchableOpacity>

          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#c1f3a6",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    height: 60,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#000",
  },
  scrollContent: {
    padding: 20,
  },
  formCard: {
    backgroundColor: "#2d2d2d",
    borderRadius: 20,
    padding: 20,
  },
  label: {
    color: "#fff",
    fontSize: 14,
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    fontSize: 16,
    color: "#000",
    justifyContent: "center",
  },
  submitButton: {
    backgroundColor: "#c1f3a6",
    borderRadius: 12,
    height: 56,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 30,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: "#000",
    fontSize: 18,
    fontWeight: "600",
  },
});
