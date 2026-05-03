import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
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
import { getDrugCount, registerDrug } from "../src/services/web3";
import { apiFetch } from "../src/utils/apiClient";

const CROP_OPTIONS = ["Wheat", "Rice", "Corn", "Soybean", "Cotton", "Sugarcane"];

type UserProfile = {
  name: string;
  farmerId: string;
  pinCode: string;
  location?: {
    address?: string;
  };
};

export default function RegisterCropScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { address } = useWallet();

  // Auto-fetched from backend
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  // User inputs
  const [cropName, setCropName] = useState(CROP_OPTIONS[0]);
  const [showCropDropdown, setShowCropDropdown] = useState(false);
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  // Fetch user profile from backend on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await apiFetch("/user/profile");
        const data = await response.json();

        if (response.ok && data.success && data.user) {
          setProfile({
            name: data.user.name || "",
            farmerId: data.user.farmerId || "",
            pinCode: data.user.pinCode || "",
            location: data.user.location,
          });
        } else {
          console.warn("Failed to fetch profile:", data.message);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setProfileLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Derive location parts from the profile's address string
  // Expected format from reverse geocode: "City, State, Country"
  const parseLocation = () => {
    const addr = profile?.location?.address || "";
    const parts = addr.split(",").map((p) => p.trim());
    return {
      district: parts[0] || "",
      state: parts[1] || parts[0] || "",
      postOffice: profile?.pinCode || "",
    };
  };

  const handleRegister = async () => {
    if (!address) {
      Alert.alert("Error", "Please connect your wallet first.");
      return;
    }

    if (!profile?.farmerId) {
      Alert.alert("Error", "Farmer ID not found. Please complete your profile first.");
      return;
    }

    if (!cropName || !quantity || !price) {
      Alert.alert("Error", "Please fill Crop Name, Quantity, and Price.");
      return;
    }

    setIsLoading(true);

    try {
      const { state, district, postOffice } = parseLocation();

      // 1. Generate batch number
      const date = new Date();
      const ddmmyy = `${String(date.getDate()).padStart(2, "0")}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getFullYear()).slice(-2)}`;
      const last4Wallet = address.slice(-4).toUpperCase();
      const stateCode = state.substring(0, 2).toUpperCase() || "XX";
      const distCode = district.substring(0, 3).toUpperCase() || "XXX";
      const postCode = postOffice.substring(0, 3).toUpperCase() || "000";

      const batchNumber = `${stateCode}-${distCode}-${postCode}-${ddmmyy}-${last4Wallet}`;

      // 2. Fetch current count from blockchain
      const count = await getDrugCount();
      const newId = count + 1;

      // 3. Call smart contract — manufacturer is the Farmer ID
      const txHash = await registerDrug(newId, cropName, profile.farmerId, batchNumber);

      // 4. Store extra metadata locally
      await AsyncStorage.setItem(
        `crop_${newId}`,
        JSON.stringify({
          quantity,
          price,
          farmerName: profile.name,
          farmerId: profile.farmerId,
          timestamp: Date.now(),
        })
      );

      Alert.alert(
        "Success 🌾",
        `Crop Registered!\n\nCrop ID: ${newId}\nBatch: ${batchNumber}\nFarmer: ${profile.farmerId}\nTx: ${String(txHash).substring(0, 20)}...`
      );
      router.back();
    } catch (error: any) {
      console.error(error);
      Alert.alert("Transaction Failed", error.message || "Failed to register crop on blockchain.");
    } finally {
      setIsLoading(false);
    }
  };

  const locationInfo = profile ? parseLocation() : { district: "", state: "", postOffice: "" };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Register Crop</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Farmer Info Card (auto-fetched, read-only) */}
          <View style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <Ionicons name="person-circle" size={22} color="#c1f3a6" />
              <Text style={styles.infoHeaderText}>Farmer Details (from profile)</Text>
            </View>

            {profileLoading ? (
              <ActivityIndicator color="#c1f3a6" style={{ marginVertical: 20 }} />
            ) : profile ? (
              <>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Name</Text>
                  <Text style={styles.infoValue}>{profile.name || "—"}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Farm ID</Text>
                  <Text style={[styles.infoValue, { color: "#c1f3a6" }]}>{profile.farmerId || "—"}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>State</Text>
                  <Text style={styles.infoValue}>{locationInfo.state || "—"}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>District</Text>
                  <Text style={styles.infoValue}>{locationInfo.district || "—"}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Pin Code</Text>
                  <Text style={styles.infoValue}>{locationInfo.postOffice || "—"}</Text>
                </View>
              </>
            ) : (
              <Text style={styles.errorText}>Failed to load profile. Please check your connection.</Text>
            )}
          </View>

          {/* Crop Registration Form */}
          <View style={styles.formCard}>
            <View style={styles.infoHeader}>
              <Ionicons name="leaf" size={22} color="#c1f3a6" />
              <Text style={styles.infoHeaderText}>Crop Information</Text>
            </View>

            <Text style={styles.label}>Crop Name</Text>
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowCropDropdown(!showCropDropdown)}
            >
              <Text style={{ color: "#333", fontSize: 16 }}>{cropName}</Text>
              <Ionicons name={showCropDropdown ? "chevron-up" : "chevron-down"} size={20} color="#999" />
            </TouchableOpacity>

            {showCropDropdown && (
              <View style={styles.dropdown}>
                {CROP_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={[styles.dropdownItem, opt === cropName && styles.dropdownItemActive]}
                    onPress={() => {
                      setCropName(opt);
                      setShowCropDropdown(false);
                    }}
                  >
                    <Text style={[styles.dropdownText, opt === cropName && { color: "#000", fontWeight: "600" }]}>
                      {opt}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <View style={styles.row}>
              <View style={styles.flex1}>
                <Text style={styles.label}>Quantity (kg)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 500"
                  placeholderTextColor="#999"
                  keyboardType="numeric"
                  value={quantity}
                  onChangeText={setQuantity}
                />
              </View>
              <View style={{ width: 15 }} />
              <View style={styles.flex1}>
                <Text style={styles.label}>Price (₹/kg)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 20"
                  placeholderTextColor="#999"
                  keyboardType="numeric"
                  value={price}
                  onChangeText={setPrice}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.submitButton, (isLoading || profileLoading || !profile) && styles.submitButtonDisabled]}
              onPress={handleRegister}
              disabled={isLoading || profileLoading || !profile}
            >
              {isLoading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color="#000" />
                  <Text style={[styles.submitButtonText, { marginLeft: 10 }]}>Awaiting MetaMask...</Text>
                </View>
              ) : (
                <Text style={styles.submitButtonText}>Register on Blockchain</Text>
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
    paddingBottom: 40,
  },
  // Farmer Info Card (read-only)
  infoCard: {
    backgroundColor: "#1e1e1e",
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  infoHeaderText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  infoLabel: {
    color: "#999",
    fontSize: 14,
  },
  infoValue: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
  },
  errorText: {
    color: "#ff6b6b",
    fontSize: 14,
    textAlign: "center",
    marginVertical: 10,
  },
  // Form Card
  formCard: {
    backgroundColor: "#2d2d2d",
    borderRadius: 20,
    padding: 20,
  },
  label: {
    color: "#fff",
    fontSize: 14,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    fontSize: 16,
    color: "#000",
    justifyContent: "center",
    flexDirection: "row",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  flex1: {
    flex: 1,
  },
  dropdown: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginTop: 4,
    overflow: "hidden",
  },
  dropdownItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  dropdownItemActive: {
    backgroundColor: "#e8f5dc",
  },
  dropdownText: {
    fontSize: 16,
    color: "#333",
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
    opacity: 0.5,
  },
  submitButtonText: {
    color: "#000",
    fontSize: 18,
    fontWeight: "600",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
});
