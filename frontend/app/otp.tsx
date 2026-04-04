import { useFonts } from "expo-font";
import { useRouter, useLocalSearchParams } from "expo-router";
import React, { useState, useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  Text,
  View,
  TouchableWithoutFeedback,
  Keyboard,
  TouchableOpacity,
  Image,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { OTPInput } from "../src/components/ui/OTPInput";
import { API_URL } from "../src/config/api";

export default function OTPVerification() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { userId, profileImage } = params as { userId?: string; profileImage?: string };

  const [fontsLoaded] = useFonts({
    "MonaSans-Bold": require("../assets/fonts/MonaSans-Bold.ttf"),
    "MonaSans-SemiBold": require("../assets/fonts/MonaSans-SemiBold.ttf"),
    "MonaSans-Medium": require("../assets/fonts/MonaSans-Medium.ttf"),
  });

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(60);

  useEffect(() => {
    let interval: any;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  if (!fontsLoaded) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator color="#000" size="large" />
      </View>
    );
  }

  const handleBack = () => {
    router.replace("/phone");
  };

  const handleVerify = async () => {
    if (otp.length !== 6) {
      Alert.alert("Error", "Please enter the complete 6-digit OTP.");
      return;
    }
    if (!userId) {
      Alert.alert("Error", "Missing user context. Please return and try again.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          otp,
        }),
      });

      const data = await response.json();
      if (response.ok && data.success && data.accessToken) {
        
        // Save Session Tokens
        await AsyncStorage.multiSet([
          ["accessToken", data.accessToken],
          ["refreshToken", data.refreshToken],
          ["user", JSON.stringify(data.user)],
        ]);

        // If user picked a profile photo, upload it now that we are authenticated!
        if (profileImage) {
          try {
            const formData = new FormData();
            formData.append("profileImage", {
              uri: profileImage,
              name: "profile.jpg",
              type: "image/jpeg",
            } as any);

            await fetch(`${API_URL}/user/update`, {
              method: "PATCH",
              headers: {
                Authorization: `Bearer ${data.accessToken}`,
              },
              body: formData,
            });
          } catch (e) {
            console.log("Failed to upload profile image:", e);
          }
        }

        // Navigate safely to layout
        router.replace("/home");
      } else {
        Alert.alert("Error", data.message || "OTP verification failed.");
      }
    } catch (error) {
      Alert.alert("Error", "Network connection failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (timer > 0 || !userId) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const data = await response.json();
      if (response.ok) {
        setTimer(60);
      } else {
        Alert.alert("Error", data.message || "Failed to resend OTP.");
      }
    } catch (error) {
      Alert.alert("Error", "Network connection failed");
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remain = secs % 60;
    return `0${mins}:${remain < 10 ? "0" : ""}${remain}`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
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

          {/* Center Content: Title + OTP grouped together */}
          <View style={styles.centerContent}>
            <Text style={styles.headerTitle}>Verify your Number</Text>

            <View style={styles.otpWrapper}>
              <OTPInput 
                length={6} 
                value={otp} 
                onChange={setOtp} 
                theme="dark"
              />
            </View>
            
            <View style={styles.resendLine}>
              {timer > 0 ? (
                <Text style={styles.resendText}>resend: {formatTime(timer)}</Text>
              ) : (
                <TouchableOpacity onPress={handleResendOTP} disabled={loading}>
                  <Text style={[styles.resendText, styles.resendActive]}>Resend Code</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Bottom Area: Dots & Button */}
          <View style={styles.bottomArea}>
            <View style={styles.dotsContainer}>
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={[styles.dot, styles.dotActive]} />
              <View style={styles.dot} />
            </View>

            <TouchableOpacity 
              style={styles.nextButton}
              onPress={handleVerify}
              disabled={loading}
            >
              <Text style={styles.nextButtonText}>{loading ? "Verifying..." : "Next"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableWithoutFeedback>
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
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    color: "#FFF",
    fontFamily: "MonaSans-Bold",
    fontSize: 28,
    textAlign: "center",
    marginBottom: 10,
  },
  otpWrapper: {
    height: 80,
    justifyContent: "center",
    width: "100%",
  },
  resendLine: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 4,
  },
  resendText: {
    color: "#7D999F",
    fontFamily: "MonaSans-Medium",
    fontSize: 13,
    textDecorationLine: "underline",
  },
  resendActive: {
    color: "#FFF",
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
    backgroundColor: "#2B525B",
    marginHorizontal: 4,
  },
  dotActive: {
    width: 24,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FFF",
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
});
