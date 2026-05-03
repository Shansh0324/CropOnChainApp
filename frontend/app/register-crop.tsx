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
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
} from "react-native-reanimated";
import { useFonts } from "expo-font";
import { useWallet } from "../src/hooks/useWallet";
import { getDrugCount, registerDrug } from "../src/services/web3";
import { apiFetch } from "../src/utils/apiClient";
import { CropSelectionModal } from "../src/components/common/CropSelectionModal";
import { ScreenHeader } from "../src/components/common/ScreenHeader";
import { SuccessModal } from "../src/components/common/SuccessModal";
import { Image } from "react-native";

type UserProfile = {
  name: string;
  farmerId: string;
  pinCode: string;
  location?: {
    address?: string;
  };
  profileImage?: string;
};

function SkeletonProfile() {
  const opacity = useSharedValue(0.5);
  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 800 }),
        withTiming(0.5, { duration: 800 })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={animatedStyle}>
      {[...Array(5)].map((_, i) => (
        <View key={i} style={styles.skeletonRow}>
          <View style={styles.skeletonLabel} />
          <View style={styles.skeletonValue} />
        </View>
      ))}
    </Animated.View>
  );
}

export default function RegisterCropScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { address, networkName, isOnVolta } = useWallet();

  const [fontsLoaded] = useFonts({
    "MonaSans-Bold": require("../assets/fonts/MonaSans-Bold.ttf"),
    "MonaSans-SemiBold": require("../assets/fonts/MonaSans-SemiBold.ttf"),
    "MonaSans-Medium": require("../assets/fonts/MonaSans-Medium.ttf"),
  });

  // Auto-fetched from backend
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  // User inputs
  const [cropName, setCropName] = useState("Wheat");
  const [showCropDropdown, setShowCropDropdown] = useState(false);
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [successModalData, setSuccessModalData] = useState<{ id: number; batch: string; farmer: string; txHash: string } | null>(null);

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
            profileImage: data.user.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.user.name || "Farmer")}&background=E9D5FF&color=7C3AED&rounded=true&size=128`,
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
  const parseLocation = () => {
    const addr = profile?.location?.address || "";
    const parts = addr.split(",").map((p) => p.trim());
    return {
      district: parts[parts.length - 3] || parts[0] || "",
      state: parts[parts.length - 2] || parts[1] || "",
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

      setSuccessModalData({
        id: newId,
        batch: batchNumber,
        farmer: profile.farmerId,
        txHash: String(txHash)
      });
      setSuccessModalVisible(true);
    } catch (error: any) {
      console.error(error);
      Alert.alert("Transaction Failed", error.message || "Failed to register crop on blockchain.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!fontsLoaded) return null;

  const locationInfo = profile ? parseLocation() : { district: "", state: "", postOffice: "" };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <ScreenHeader title="Register Crop" />

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          
          {/* Network Indicator */}
          <View style={[styles.networkBadge, isOnVolta ? styles.networkBadgeOk : styles.networkBadgeWarn]}>
            <View style={[styles.networkDot, { backgroundColor: isOnVolta ? "#22C55E" : "#EF4444" }]} />
            <Text style={[styles.networkBadgeText, { color: isOnVolta ? "#22C55E" : "#EF4444" }]}>{networkName}</Text>
          </View>

          {!isOnVolta && (
            <View style={styles.networkWarning}>
              <Ionicons name="warning-outline" size={16} color="#FBBF24" />
              <Text style={styles.networkWarningText}>Please switch to Volta Testnet in MetaMask to register crops.</Text>
            </View>
          )}
          
          {/* Farmer Info Card */}
          <View style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <View style={styles.avatarWrapper}>
                {profile?.profileImage ? (
                  <Image source={{ uri: profile.profileImage }} style={styles.avatarImage} />
                ) : (
                  <View style={styles.iconWrapper}>
                    <Ionicons name="person" size={18} color="#E9D5FF" />
                  </View>
                )}
              </View>
              <Text style={styles.infoHeaderText}>Farmer Details</Text>
            </View>

            {profileLoading ? (
              <SkeletonProfile />
            ) : profile ? (
              <>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Name</Text>
                  <Text style={styles.infoValue}>{profile.name || "—"}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Farm ID</Text>
                  <Text style={[styles.infoValue, { color: "#E9D5FF", fontFamily: "MonaSans-SemiBold" }]}>{profile.farmerId || "—"}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>State</Text>
                  <Text style={styles.infoValue}>{locationInfo.state || "—"}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>District</Text>
                  <Text style={styles.infoValue}>{locationInfo.district || "—"}</Text>
                </View>
                <View style={[styles.infoRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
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
              <View style={styles.iconWrapper}>
                <Ionicons name="leaf" size={18} color="#E9D5FF" />
              </View>
              <Text style={styles.infoHeaderText}>Crop Information</Text>
            </View>

            <Text style={styles.label}>Crop Name</Text>
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowCropDropdown(!showCropDropdown)}
              activeOpacity={0.8}
            >
              <Text style={styles.inputText}>{cropName}</Text>
              <Ionicons name={showCropDropdown ? "chevron-up" : "chevron-down"} size={20} color="#888" />
            </TouchableOpacity>

            <CropSelectionModal
              visible={showCropDropdown}
              onClose={() => setShowCropDropdown(false)}
              selectedCrop={cropName}
              onCropSelect={(crop) => setCropName(crop)}
            />

            <View style={styles.row}>
              <View style={styles.flex1}>
                <Text style={styles.label}>Quantity</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="scale-outline" size={18} color="#888" style={{ marginRight: 8 }} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="500"
                    placeholderTextColor="#555"
                    keyboardType="numeric"
                    value={quantity}
                    onChangeText={setQuantity}
                  />
                  <Text style={styles.inputUnit}>kg</Text>
                </View>
              </View>
              <View style={{ width: 16 }} />
              <View style={styles.flex1}>
                <Text style={styles.label}>Price</Text>
                <View style={styles.inputContainer}>
                  <Text style={[styles.inputUnit, { marginRight: 8, marginLeft: 0 }]}>₹</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="20"
                    placeholderTextColor="#555"
                    keyboardType="numeric"
                    value={price}
                    onChangeText={setPrice}
                  />
                  <Text style={styles.inputUnit}>/kg</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.submitButton, (isLoading || profileLoading || !profile) && styles.submitButtonDisabled]}
              onPress={handleRegister}
              disabled={isLoading || profileLoading || !profile}
              activeOpacity={0.8}
            >
              {isLoading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color="#FFF" />
                  <Text style={[styles.submitButtonText, { marginLeft: 10 }]}>Registering...</Text>
                </View>
              ) : (
                <Text style={styles.submitButtonText}>Register on Blockchain</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
        
        {successModalData && (
          <SuccessModal
            visible={successModalVisible}
            onClose={() => {
              setSuccessModalVisible(false);
              router.back();
            }}
            title="Success"
            message={`Crop Registered!\n\nCrop ID: ${successModalData.id}\nBatch: ${successModalData.batch}\nFarmer: ${successModalData.farmer}`}
            txHash={successModalData.txHash}
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111111",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  // Cards
  infoCard: {
    backgroundColor: "#161616",
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  formCard: {
    backgroundColor: "#161616",
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  avatarWrapper: {
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#333",
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(233, 213, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  infoHeaderText: {
    color: "#FFF",
    fontSize: 16,
    fontFamily: "MonaSans-SemiBold",
    marginLeft: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#2A2A2A",
  },
  infoLabel: {
    color: "#888",
    fontSize: 14,
    fontFamily: "MonaSans-Medium",
  },
  infoValue: {
    color: "#FFF",
    fontSize: 14,
    fontFamily: "MonaSans-Medium",
  },
  errorText: {
    color: "#EF4444",
    fontSize: 14,
    fontFamily: "MonaSans-Medium",
    textAlign: "center",
    marginVertical: 10,
  },
  // Form Elements
  label: {
    color: "#FFF",
    fontSize: 14,
    fontFamily: "MonaSans-Medium",
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#111",
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 54,
    borderWidth: 1,
    borderColor: "#333",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  inputText: {
    color: "#FFF",
    fontSize: 15,
    fontFamily: "MonaSans-Medium",
  },
  inputContainer: {
    backgroundColor: "#111",
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 54,
    borderWidth: 1,
    borderColor: "#333",
    flexDirection: "row",
    alignItems: "center",
  },
  textInput: {
    color: "#FFF",
    fontSize: 15,
    fontFamily: "MonaSans-Medium",
    flex: 1,
    height: "100%",
  },
  inputUnit: {
    color: "#666",
    fontSize: 14,
    fontFamily: "MonaSans-Medium",
    marginLeft: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  flex1: {
    flex: 1,
  },
  dropdown: {
    backgroundColor: "#222",
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#333",
    overflow: "hidden",
  },
  dropdownItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  dropdownItemActive: {
    backgroundColor: "rgba(124, 58, 237, 0.1)",
  },
  dropdownText: {
    fontSize: 15,
    color: "#AAA",
    fontFamily: "MonaSans-Medium",
  },
  dropdownTextActive: {
    color: "#E9D5FF",
    fontFamily: "MonaSans-SemiBold",
  },
  submitButton: {
    backgroundColor: "#FF5A1F",
    borderRadius: 24,
    height: 56,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 32,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontFamily: "MonaSans-Bold",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  // Skeleton
  skeletonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#2A2A2A",
  },
  skeletonLabel: {
    width: 60,
    height: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 4,
  },
  skeletonValue: {
    width: 100,
    height: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 4,
  },
  // Network Badge
  networkBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
    gap: 6,
    borderWidth: 1,
  },
  networkBadgeOk: {
    backgroundColor: "rgba(34, 197, 94, 0.08)",
    borderColor: "rgba(34, 197, 94, 0.2)",
  },
  networkBadgeWarn: {
    backgroundColor: "rgba(239, 68, 68, 0.08)",
    borderColor: "rgba(239, 68, 68, 0.2)",
  },
  networkDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  networkBadgeText: {
    fontSize: 12,
    fontFamily: "MonaSans-SemiBold",
  },
  networkWarning: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(251, 191, 36, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.2)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  networkWarningText: {
    color: "#FBBF24",
    fontSize: 12,
    fontFamily: "MonaSans-Medium",
    flex: 1,
  },
});
