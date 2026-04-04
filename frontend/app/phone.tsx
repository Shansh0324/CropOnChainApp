import { useFonts } from "expo-font";
import { useRouter, useLocalSearchParams } from "expo-router";
import React, { useState, useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableWithoutFeedback,
  Keyboard,
  TouchableOpacity,
  ScrollView,
  Image,
  SafeAreaView,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeOut, SlideInRight } from "react-native-reanimated";
import { BlackButton } from "../src/components/ui/BlackButton";
import { API_URL } from "../src/config/api";
import { useWallet } from "../src/hooks/useWallet";

type Step = "role" | "contact" | "email_otp" | "phone_otp";
type Role = "farmer" | "buyer" | null;

export default function PhoneInput() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const {
    name: paramName,
    role: paramRole,
    pinCode,
    profileImage,
    locationAddress,
    locationLat,
    locationLng,
  } = params;
  const { address } = useWallet();

  const [fontsLoaded] = useFonts({
    "MonaSans-Bold": require("../assets/fonts/MonaSans-Bold.ttf"),
    "MonaSans-SemiBold": require("../assets/fonts/MonaSans-SemiBold.ttf"),
    "MonaSans-Medium": require("../assets/fonts/MonaSans-Medium.ttf"),
  });

  // Form Data
  const [phone, setPhone] = useState("");
  const [isCodeDropdownOpen, setIsCodeDropdownOpen] = useState(false);
  const [selectedCode, setSelectedCode] = useState("91+");
  
  // Validation State
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);

  if (!fontsLoaded) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator color="#000" size="large" />
      </View>
    );
  }

  // --- Handlers ---

  const handleBack = () => {
    router.push("/profile");
  };

  const handleNextPhone = async () => {
    if (!phone.trim() || phone.length < 5) {
      setErrors({ ...errors, phone: "Valid phone is required" });
      return;
    }
    Keyboard.dismiss();
    setErrors({});

    if (!address) {
      Alert.alert("Error", "No wallet address found. Please reconnect MetaMask.");
      return;
    }
    if (!paramRole) {
      Alert.alert("Error", "No role selected. Please go back and select a role.");
      return;
    }

    setLoading(true);
    try {
      const fullPhone = `${selectedCode.replace("+", "")}${phone}`;
      
      // Auto-populate required fields bypassing the modal
      const bypassRole = paramRole as string;
      const bypassName = paramName || "Web3 User";

      const locationData = (locationLat && locationLng) ? {
        latitude: parseFloat(locationLat as string),
        longitude: parseFloat(locationLng as string),
        address: locationAddress as string,
      } : undefined;

      const response = await fetch(`${API_URL}/auth/web3-signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metamaskAddress: address,
          role: bypassRole,
          name: bypassName,
          phone: fullPhone,
          pinCode: pinCode || undefined,
          location: locationData,
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        router.push({
           pathname: "/otp" as any,
           params: { userId: data.userId, profileImage: profileImage as string }
        });
      } else {
        Alert.alert("Error", data.message || "Failed to submit details.");
      }
    } catch (error) {
      Alert.alert("Error", "Network connection failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.container}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.baseScreen}>
            {/* Top Header */}
            <View style={styles.topHeader}>
              <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={24} color="#FFF" />
              </TouchableOpacity>
              <Image 
                source={require("../assets/images/annaData.png")} 
                style={styles.logoTopRight} 
                resizeMode="contain" 
              />
            </View>

            {/* Center Main Illustration */}
            <View style={styles.mainIllustrationContainer}>
              <Image 
                source={require("../assets/images/img2.png")} 
                style={styles.img} 
                resizeMode="contain" 
              />
            </View>

            {/* Phone Input Selection */}
            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Your Phone Number</Text>
              
              <View style={[styles.dropdownInput, styles.phoneInputRow, errors.phone ? styles.inputErrorBorder : null]}>
                 <TouchableOpacity 
                    style={styles.prefixDropdown}
                    activeOpacity={0.8}
                    onPress={() => setIsCodeDropdownOpen(!isCodeDropdownOpen)}
                 >
                   <Text style={styles.dropdownText}>{selectedCode}</Text>
                   <Ionicons name="chevron-down" size={16} color="#FFF" style={{marginLeft: 4}} />
                 </TouchableOpacity>
                 <View style={styles.verticalDivider} />
                 <TextInput 
                    placeholder="Enter Number"
                    placeholderTextColor="#7D999F"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={(txt: string) => { setPhone(txt); setErrors({ ...errors, phone: "" }) }}
                    style={styles.rawPhoneInput}
                 />
              </View>

              {/* Simulated Country Code Dropdown */}
              {isCodeDropdownOpen && (
                <View style={styles.dropdownOptions}>
                  <TouchableOpacity onPress={() => { setSelectedCode("91+"); setIsCodeDropdownOpen(false); }}>
                    <Text style={styles.dropdownOptionText}>91+ (India)</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => { setSelectedCode("1+"); setIsCodeDropdownOpen(false); }}>
                    <Text style={styles.dropdownOptionText}>1+ (US/CA)</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => { setSelectedCode("44+"); setIsCodeDropdownOpen(false); }}>
                    <Text style={styles.dropdownOptionText}>44+ (UK)</Text>
                  </TouchableOpacity>
                </View>
              )}

              {errors.phone && <Text style={styles.errorTextDarkBg}>{errors.phone}</Text>}
            </View>

            {/* Bottom Area: Dots & Button - matches language.tsx position */}
            <View style={styles.bottomArea}>
              <View style={styles.dotsContainer}>
                <View style={styles.dot} />
                <View style={styles.dot} />
                <View style={[styles.dot, styles.dotActive]} />
                <View style={styles.dot} />
                <View style={styles.dot} />
              </View>

              <TouchableOpacity 
                style={styles.nextButton}
                onPress={handleNextPhone}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.nextButtonText}>Next</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0E363E",
  },
  container: {
    flex: 1,
  },
  baseScreen: {
    flex: 1,
    backgroundColor: "#0E363E",
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  topHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: Platform.OS === "android" ? 40 : 10,
  },
  backBtn: {
    padding: 8,
    marginLeft: -8,
  },
  logoTopRight: {
    width: 120,
    height: 40,
  },
  mainIllustrationContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  img: {
    width: "120%",
    maxHeight: 500,
  },
  formSection: {
    marginBottom: 20,
    position: "relative",
    zIndex: 10,
  },
  formLabel: {
    color: "#FFF",
    fontFamily: "MonaSans-SemiBold",
    fontSize: 14,
    marginBottom: 10,
  },
  dropdownInput: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#185B68",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  phoneInputRow: {
    justifyContent: "flex-start",
    paddingVertical: 4,
  },
  inputErrorBorder: {
    borderColor: "#FF5252",
  },
  dropdownText: {
    color: "#FFF",
    fontFamily: "MonaSans-Medium",
    fontSize: 16,
  },
  prefixDropdown: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    marginRight: 4,
  },
  verticalDivider: {
    width: 1,
    height: "60%",
    backgroundColor: "#185B68",
    marginHorizontal: 12,
  },
  rawPhoneInput: {
    flex: 1,
    color: "#FFF",
    fontFamily: "MonaSans-Medium",
    fontSize: 16,
    paddingVertical: 8,
  },
  dropdownOptions: {
    position: "absolute",
    top: 75, // Adjust drop position for code box
    left: 0,
    width: 140, // Only cover prefix area visually
    backgroundColor: "#185B68",
    borderRadius: 12,
    padding: 10,
    zIndex: 999,
  },
  dropdownOptionText: {
    color: "#FFF",
    fontFamily: "MonaSans-Medium",
    fontSize: 16,
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  errorTextDarkBg: {
    color: "#FF5252",
    fontFamily: "MonaSans-Medium",
    marginTop: 8,
    fontSize: 13,
  },
  bottomArea: {
    alignItems: "center",
    marginBottom: 30,
  },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#2B525B", // dimmed dot color
    marginHorizontal: 4,
  },
  dotActive: {
    width: 24,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FFF", // active wide dot
  },
  nextButton: {
    backgroundColor: "#23AB49",
    width: "100%",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  nextButtonText: {
    color: "#FFF",
    fontFamily: "MonaSans-Bold",
    fontSize: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)", // Dimmed background
    justifyContent: "flex-end", // Push sheet to bottom
  },
  sheetContainer: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    minHeight: "65%", // Dynamic height based on content but minimum 65%
    maxHeight: "90%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20,
    paddingTop: 12,
  },
  dragHandle: {
    width: 40,
    height: 5,
    backgroundColor: "#DDDDDD",
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 20,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  stepContainer: {
    flex: 1,
  },
  sheetTitle: {
    fontFamily: "MonaSans-Bold",
    fontSize: 28,
    color: "#111",
    marginBottom: 8,
  },
  sheetSubtitle: {
    fontFamily: "MonaSans-Medium",
    fontSize: 15,
    color: "#777",
    marginBottom: 24,
  },
  btnWrapper: {
    marginTop: 24,
    width: "100%",
  },
  errorTextCenter: {
    color: "#FF3B30",
    fontFamily: "MonaSans-Medium",
    textAlign: "center",
    marginTop: 10,
  },
  timerContainer: {
    alignItems: "center",
    marginTop: 10,
    marginBottom: 10,
  },
  timerText: {
    fontFamily: "MonaSans-Medium",
    color: "#888",
    fontSize: 14,
  },
  resendText: {
    fontFamily: "MonaSans-SemiBold",
    color: "#000",
    fontSize: 14,
    textDecorationLine: "underline",
  },
  flexView: {
    flex: 1,
    justifyContent: "space-between",
  },
});
