import { useFonts } from "expo-font";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiFetch } from "../src/utils/apiClient";
import { API_URL } from "../src/config/api";
import { useWallet } from "../src/hooks/useWallet";
import { BottomNav } from "../src/components/home/BottomNav";

export default function UserProfile() {
  const router = useRouter();
  const { disconnect } = useWallet();

  const [fontsLoaded] = useFonts({
    "MonaSans-Bold": require("../assets/fonts/MonaSans-Bold.ttf"),
    "MonaSans-SemiBold": require("../assets/fonts/MonaSans-SemiBold.ttf"),
    "MonaSans-Medium": require("../assets/fonts/MonaSans-Medium.ttf"),
  });

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) {
        router.replace("/get-started");
        return;
      }

      setLoading(true);
      const response = await apiFetch("/user/profile");
      const data = await response.json();

      if (response.ok && data.success) {
        setProfile(data.user);
      }
    } catch (error) {
      console.log("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutConfirm = async () => {
    setLogoutModalVisible(false);
    await disconnect();
    await AsyncStorage.multiRemove(["accessToken", "refreshToken", "user"]);
    router.replace("/");
  };

  const resolveImageUrl = (url?: string) => {
    if (!url) return null;
    if (url.startsWith("http")) return url;
    const baseUrl = API_URL.replace("/api", "");
    return `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  if (!fontsLoaded) return null;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            {profile?.profileImage ? (
              <Image source={{ uri: resolveImageUrl(profile.profileImage)! }} style={styles.avatar} />
            ) : (
              <Ionicons name="person" size={40} color="#3E6169" />
            )}
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{profile?.name || "Loading..."}</Text>
            <Text style={styles.profileId}>{profile?.farmerId || "No Farm ID"}</Text>
          </View>
        </View>

        {/* Options List */}
        <View style={styles.menuGroup}>
          <TouchableOpacity style={styles.menuItem} onPress={() => router.push("/profile-details")}>
            <Text style={styles.menuText}>Profile</Text>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>
          <View style={styles.separator} />

          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuText}>Notification</Text>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        <View style={styles.menuGroup}>
          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuText}>More</Text>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        <View style={styles.menuGroup}>
          <TouchableOpacity style={styles.menuItem} onPress={() => setLogoutModalVisible(true)}>
            <Text style={styles.menuText}>Log Out</Text>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      <BottomNav />

      {/* Logout Modal */}
      <Modal
        visible={logoutModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setLogoutModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Are you sure you want{'\n'}to log out?</Text>
            <Text style={styles.modalSubtitle}>
              Log out will remove your access until{'\n'}you log back in.
            </Text>
            
            <View style={styles.modalButtonRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setLogoutModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmButton} onPress={handleLogoutConfirm}>
                <Text style={styles.confirmButtonText}>Log Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111111", // Dark background
    paddingTop: Platform.OS === "android" ? 60 : 70, // Moved vertically down
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#222",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    color: "#fff",
    fontFamily: "MonaSans-SemiBold",
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  profileCard: {
    backgroundColor: "#222222",
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#333",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
    overflow: "hidden",
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    color: "#fff",
    fontSize: 18,
    fontFamily: "MonaSans-SemiBold",
    marginBottom: 4,
  },
  profileId: {
    color: "#aaa",
    fontSize: 14,
    fontFamily: "MonaSans-Medium",
  },
  menuGroup: {
    backgroundColor: "#222222",
    borderRadius: 20,
    marginBottom: 20,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 18,
    paddingHorizontal: 20,
  },
  menuText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "MonaSans-Medium",
  },
  separator: {
    height: 1,
    backgroundColor: "#333",
    marginLeft: 20,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalContainer: {
    backgroundColor: "#222222",
    borderRadius: 24,
    padding: 24,
    width: "100%",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 22,
    color: "#fff",
    fontFamily: "MonaSans-SemiBold",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 30,
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#aaa",
    fontFamily: "MonaSans-Medium",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 30,
  },
  modalButtonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FF5A1F",
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#FF5A1F",
    fontSize: 16,
    fontFamily: "MonaSans-SemiBold",
  },
  confirmButton: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    backgroundColor: "#FF5A1F",
    justifyContent: "center",
    alignItems: "center",
  },
  confirmButtonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "MonaSans-SemiBold",
  },
});
