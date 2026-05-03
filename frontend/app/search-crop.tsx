import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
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
import { getDrugDetails } from "../src/services/web3";

export default function SearchCropScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [cropId, setCropId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [cropData, setCropData] = useState<any>(null);

  const handleSearch = async () => {
    if (!cropId || isNaN(Number(cropId))) {
      Alert.alert("Error", "Please enter a valid numeric Crop ID");
      return;
    }

    setIsLoading(true);
    setCropData(null);

    try {
      const details = await getDrugDetails(Number(cropId));
      
      if (details.owner === "0x0000000000000000000000000000000000000000") {
        Alert.alert("Not Found", "Crop does not exist on the blockchain.");
        return;
      }

      // Fetch local metadata
      const localDataStr = await AsyncStorage.getItem(`crop_${cropId}`);
      let localData = null;
      if (localDataStr) {
        localData = JSON.parse(localDataStr);
      }

      setCropData({
        ...details,
        quantity: localData?.quantity || "N/A",
        price: localData?.price || "N/A",
        farmerName: localData?.farmerName || "N/A",
        farmerId: localData?.farmerId || details.manufacturer || "N/A",
        timestamp: localData?.timestamp ? new Date(localData.timestamp).toLocaleString() : "N/A",
      });

    } catch (error: any) {
      console.error(error);
      Alert.alert("Error", error.message || "Failed to fetch crop details");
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
          <Text style={styles.headerTitle}>Search Crop</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.searchCard}>
            <Text style={styles.label}>Enter Crop ID</Text>
            <View style={styles.searchRow}>
              <TextInput
                style={styles.searchInput}
                placeholder="e.g. 1"
                placeholderTextColor="#999"
                keyboardType="numeric"
                value={cropId}
                onChangeText={setCropId}
              />
              <TouchableOpacity 
                style={styles.searchButton} 
                onPress={handleSearch}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <Ionicons name="search" size={24} color="#000" />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {cropData && (
            <View style={styles.resultCard}>
              <Text style={styles.resultHeader}>Crop Details</Text>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Name:</Text>
                <Text style={styles.detailValue}>{cropData.name}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Manufacturer:</Text>
                <Text style={styles.detailValue}>{cropData.manufacturer}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Farmer Name:</Text>
                <Text style={styles.detailValue}>{cropData.farmerName}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Farm ID:</Text>
                <Text style={styles.detailValue}>{cropData.farmerId}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Batch Number:</Text>
                <Text style={styles.detailValue}>{cropData.batchNumber}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Owner Address:</Text>
                <Text style={styles.detailValue} numberOfLines={1} ellipsizeMode="middle">
                  {cropData.owner}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Quantity:</Text>
                <Text style={styles.detailValue}>{cropData.quantity} kg</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Price:</Text>
                <Text style={styles.detailValue}>${cropData.price}/kg</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Registered On:</Text>
                <Text style={styles.detailValue}>{cropData.timestamp}</Text>
              </View>
            </View>
          )}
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
  searchCard: {
    backgroundColor: "#2d2d2d",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },
  label: {
    color: "#fff",
    fontSize: 14,
    marginBottom: 8,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  searchInput: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    fontSize: 16,
    color: "#000",
    marginRight: 10,
  },
  searchButton: {
    backgroundColor: "#c1f3a6",
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  resultCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
  },
  resultHeader: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#000",
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: "#666",
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    color: "#000",
    fontWeight: "600",
    flex: 2,
    textAlign: "right",
  },
});
