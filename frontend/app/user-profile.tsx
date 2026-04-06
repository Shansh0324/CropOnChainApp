import { useFonts } from "expo-font";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiFetch } from "../src/utils/apiClient";
import { API_URL } from "../src/config/api";
import { useWallet } from "../src/hooks/useWallet";

type UserProfileData = {
  name: string;
  phone: string;
  role: string;
  profileImage?: string;
  metamaskAddress?: string;
  farmerId?: string;
  location?: {
    address?: string;
  };
};

export default function UserProfile() {
  const router = useRouter();
  const { disconnect } = useWallet();

  const [fontsLoaded] = useFonts({
    "MonaSans-Bold": require("../assets/fonts/MonaSans-Bold.ttf"),
    "MonaSans-SemiBold": require("../assets/fonts/MonaSans-SemiBold.ttf"),
    "MonaSans-Medium": require("../assets/fonts/MonaSans-Medium.ttf"),
  });

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfileData | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) {
        Alert.alert("Session Expired", "Please login again.");
        router.replace("/get-started");
        return;
      }

      setLoading(true);
      const response = await apiFetch("/user/profile");
      const data = await response.json();

      if (response.ok && data.success) {
        setProfile(data.user);
      } else {
        Alert.alert("Error", data.message || "Failed to load profile details.");
      }
    } catch (error: any) {
      console.log("Error fetching profile:", error);
      if (error.message === "Refresh token expired") {
        Alert.alert("Session Expired", "Your session has expired. Please login again.");
        router.replace("/get-started");
      } else {
        Alert.alert("Error", "Network error. Unable to load profile.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout? This will disconnect your wallet and clear all session data.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              // Disconnect MetaMask / WalletConnect session
              await disconnect();

              // Clear only our auth data. DO NOT use clear() as it destroys WalletConnect's internal cache!
              await AsyncStorage.multiRemove(["accessToken", "refreshToken", "user"]);

              // Redirect to index so it cleanly handles the completely logged-out state
              router.replace("/");
            } catch (error) {
              console.log("Logout error:", error);
              // Force redirect even if something fails
              await AsyncStorage.multiRemove(["accessToken", "refreshToken", "user"]);
              router.replace("/");
            }
          },
        },
      ]
    );
  };

  if (!fontsLoaded) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator color="#4ADE80" size="large" />
      </View>
    );
  }

  const formatWallet = (address?: string) => {
    if (!address) return "Not connected";
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  const formatPhoneNumber = (phone?: string) => {
    if (!phone) return "Not provided";

    let formatted = phone;
    // Add "+" if missing but starts with "91"
    if (formatted.startsWith("91") && !formatted.startsWith("+")) {
      formatted = "+" + formatted;
    }

    // Check if phone starts with +91 without a space
    if (formatted.startsWith("+91") && formatted.length > 3 && formatted[3] !== " ") {
      return `+91 ${formatted.substring(3)}`;
    }
    return formatted;
  };

  const resolveImageUrl = (url?: string) => {
    if (!url) return null;
    if (url.startsWith("http")) return url;
    const baseUrl = API_URL.replace("/api", "");
    return `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4ADE80" />
          <Text style={styles.loadingText}>Fetching profile...</Text>
        </View>
      ) : profile ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Image & Name */}
          <View style={styles.profileHeader}>
            <View style={styles.profileImageContainer}>
              {profile.profileImage ? (
                <Image
                  source={{ uri: resolveImageUrl(profile.profileImage) || undefined }}
                  style={styles.profileImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.placeholderImage}>
                  <Ionicons name="person" size={60} color="#3E6169" />
                </View>
              )}
            </View>
            <Text style={styles.userName}>{profile.name}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{profile.role?.toUpperCase() || "USER"}</Text>
            </View>
          </View>

          {/* Details Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="information-circle-outline" size={20} color="#23AB49" />
              <Text style={styles.cardTitle}>Account Details</Text>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Ionicons name="call" size={18} color="#7D999F" />
              </View>
              <View style={styles.detailTextContainer}>
                <Text style={styles.detailLabel}>Phone Number</Text>
                <Text style={styles.detailValue}>{formatPhoneNumber(profile.phone)}</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Ionicons name="person" size={18} color="#7D999F" />
              </View>
              <View style={styles.detailTextContainer}>
                <Text style={styles.detailLabel}>Account Type</Text>
                <Text style={styles.detailValue}>
                  {profile.role ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1) : "User"}
                </Text>
              </View>
            </View>

            {profile.farmerId ? (
              <View style={styles.detailRow}>
                <View style={styles.detailIcon}>
                  <Ionicons name="id-card" size={18} color="#7D999F" />
                </View>
                <View style={styles.detailTextContainer}>
                  <Text style={styles.detailLabel}>Farm ID</Text>
                  <Text style={styles.detailValue}>{profile.farmerId}</Text>
                </View>
              </View>
            ) : null}

            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Ionicons name="wallet" size={18} color="#7D999F" />
              </View>
              <View style={styles.detailTextContainer}>
                <Text style={styles.detailLabel}>Wallet Address</Text>
                <Text style={styles.detailValue}>{formatWallet(profile.metamaskAddress)}</Text>
              </View>
            </View>

            <View style={[styles.detailRow, styles.lastRow]}>
              <View style={styles.detailIcon}>
                <Ionicons name="location" size={18} color="#7D999F" />
              </View>
              <View style={styles.detailTextContainer}>
                <Text style={styles.detailLabel}>Address</Text>
                <Text style={styles.detailValue}>
                  {profile.location?.address || "Location not provided"}
                </Text>
              </View>
            </View>
          </View>

          {/* Logout Button */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            {/* <Ionicons name="log-out-outline" size={20} color="#FFF" /> */}
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>No profile data available.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#c1f3a6",
    paddingTop: Platform.OS === "android" ? 40 : 50,
  },
  topHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 25,
    marginBottom: 20,
  },
  backBtn: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    color: "#000",
    fontFamily: "MonaSans-Bold",
    fontSize: 22,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    color: "#7D999F",
    fontFamily: "MonaSans-Medium",
    fontSize: 16,
  },
  errorText: {
    color: "#e74c3c",
    fontFamily: "MonaSans-Medium",
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  profileHeader: {
    alignItems: "center",
    marginBottom: 35,
  },
  profileImageContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: "#000",
    padding: 4,
    marginBottom: 16,
  },
  profileImage: {
    width: "100%",
    height: "100%",
    borderRadius: 56,
  },
  placeholderImage: {
    width: "100%",
    height: "100%",
    borderRadius: 56,
    backgroundColor: "#2d2d2d",
    justifyContent: "center",
    alignItems: "center",
  },
  userName: {
    fontSize: 26,
    color: "#000",
    fontFamily: "MonaSans-Bold",
    marginBottom: 8,
  },
  roleBadge: {
    backgroundColor: "#000",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#000",
  },
  roleText: {
    color: "#c1f3a6",
    fontFamily: "MonaSans-SemiBold",
    fontSize: 12,
    letterSpacing: 1,
  },
  card: {
    backgroundColor: "#2d2d2d",
    borderRadius: 24,
    padding: 24,
    borderWidth: 0,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    color: "#FFF",
    fontFamily: "MonaSans-SemiBold",
    marginLeft: 8,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#404040",
  },
  lastRow: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  detailIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#404040",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
    marginTop: 2,
  },
  detailTextContainer: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 13,
    color: "#7D999F",
    fontFamily: "MonaSans-Medium",
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    color: "#FFF",
    fontFamily: "MonaSans-Medium",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#DC2626",
    borderRadius: 16,
    paddingVertical: 16,
    marginTop: 24,
    gap: 10,
  },
  logoutText: {
    color: "#FFF",
    fontFamily: "MonaSans-Bold",
    fontSize: 16,
  },
});
