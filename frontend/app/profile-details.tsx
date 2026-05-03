import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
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
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
} from "react-native";
import { API_URL } from "../src/config/api";
import { apiFetch } from "../src/utils/apiClient";

export default function ProfileDetails() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  // Editable fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await apiFetch("/user/profile");
      const data = await response.json();
      if (response.ok && data.success) {
        setProfile(data.user);
        setName(data.user.name || "");
        setPhone(formatPhoneNumber(data.user.phone || ""));
        setLocation(data.user.location?.address || "");
      }
    } catch (error) {
      console.log("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatPhoneNumber = (phoneStr: string) => {
    if (!phoneStr) return "";
    let cleaned = phoneStr.replace(/[^\d+]/g, '');
    if (!cleaned.startsWith('+91')) {
      if (cleaned.startsWith('91')) {
        cleaned = '+' + cleaned;
      } else if (!cleaned.startsWith('+')) {
        cleaned = '+91 ' + cleaned.replace(/^\+?9?1?/, '');
      }
    }
    
    if (cleaned.startsWith('+91')) {
      const rest = cleaned.substring(3).replace(/\s/g, '');
      return `+91 ${rest}`;
    }
    return cleaned;
  };

  const handlePhoneChange = (text: string) => {
    setPhone(formatPhoneNumber(text));
  };

  const fetchLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Permission to access location was denied');
      return;
    }

    try {
      const loc = await Location.getCurrentPositionAsync({});
      const geocode = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude
      });
      
      if (geocode && geocode.length > 0) {
        const place = geocode[0];
        const addressParts = [place.name, place.street, place.subregion, place.city, place.region, place.country].filter(Boolean);
        // filter out exact duplicates (e.g. name and street can be the same)
        const uniqueParts = [...new Set(addressParts)];
        setLocation(uniqueParts.join(", "));
      }
    } catch (error) {
      console.log('Error fetching location:', error);
      Alert.alert('Error', 'Failed to fetch current location');
    }
  };

  const resolveImageUrl = (url?: string) => {
    if (!url) return null;
    if (url.startsWith("http")) return url;
    const baseUrl = API_URL.replace("/api", "");
    return `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  const formatWallet = (address?: string) => {
    if (!address) return "Not connected";
    return `${address.substring(0, 10)}...${address.substring(address.length - 8)}`;
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "We need camera roll permissions to change your profile picture.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const formData = new FormData();

      if (name !== profile?.name) {
        formData.append("name", name);
      }
      if (phone !== profile?.phone) {
        formData.append("phone", phone);
      }
      if (location !== (profile?.location?.address || "")) {
        formData.append("location", JSON.stringify({ address: location }));
      }

      if (selectedImage) {
        const filename = selectedImage.split("/").pop() || "profile.jpg";
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : "image/jpeg";
        formData.append("profileImage", {
          uri: selectedImage,
          name: filename,
          type,
        } as any);
      }

      const response = await apiFetch("/user/update", {
        method: "PATCH",
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.success) {
        Alert.alert("Success", "Profile updated successfully!");
        setProfile(data.user);
        setSelectedImage(null);
      } else {
        Alert.alert("Error", data.message || "Failed to update profile.");
      }
    } catch (error: any) {
      console.log("Save error:", error);
      Alert.alert("Error", "Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Check if any field has changed
  const hasChanges =
    name !== (profile?.name || "") ||
    phone !== (profile?.phone || "") ||
    location !== (profile?.location?.address || "") ||
    selectedImage !== null;

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator color="#FF5A1F" size="large" />
      </View>
    );
  }

  const displayImage = selectedImage || resolveImageUrl(profile?.profileImage);

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <TouchableOpacity style={styles.avatarContainer} onPress={pickImage} activeOpacity={0.8}>
            {displayImage ? (
              <Image source={{ uri: displayImage }} style={styles.avatar} />
            ) : (
              <Ionicons name="person" size={60} color="#3E6169" />
            )}
            <View style={styles.cameraButton}>
              <Ionicons name="camera" size={16} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Editable: Name */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Name</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              placeholderTextColor="#555"
            />
          </View>
        </View>

        {/* Editable: Phone Number */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Phone Number</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              value={phone}
              onChangeText={handlePhoneChange}
              placeholder="Enter phone number"
              placeholderTextColor="#555"
              keyboardType="phone-pad"
            />
          </View>
        </View>

        {/* Read-only row: Account Type + Farm ID */}
        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1, marginRight: 10 }]}>
            <Text style={[styles.label, styles.readOnlyLabel]}>Account Type</Text>
            <View style={[styles.inputContainer, styles.readOnlyInput]}>
              <Text style={[styles.inputText, styles.readOnlyText]} numberOfLines={1}>
                {profile?.role ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1) : "N/A"}
              </Text>
              <Ionicons name="lock-closed" size={16} color="#444" />
            </View>
          </View>

          <View style={[styles.formGroup, { flex: 1, marginLeft: 10 }]}>
            <Text style={[styles.label, styles.readOnlyLabel]}>Farm ID</Text>
            <View style={[styles.inputContainer, styles.readOnlyInput]}>
              <Text style={[styles.inputText, styles.readOnlyText]} numberOfLines={1}>
                {profile?.farmerId || "N/A"}
              </Text>
              <Ionicons name="lock-closed" size={16} color="#444" />
            </View>
          </View>
        </View>

        {/* Read-only: Wallet Address */}
        <View style={styles.formGroup}>
          <Text style={[styles.label, styles.readOnlyLabel]}>Wallet Address</Text>
          <View style={[styles.inputContainer, styles.readOnlyInput]}>
            <Text style={[styles.inputText, styles.readOnlyText]}>
              {formatWallet(profile?.metamaskAddress)}
            </Text>
            <Ionicons name="lock-closed" size={16} color="#444" />
          </View>
        </View>

        {/* Editable: Location */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Location</Text>
          <View style={[styles.inputContainer, { height: 80, alignItems: "flex-start", paddingTop: 16 }]}>
            <TextInput
              style={[styles.textInput, { height: 60, textAlignVertical: "top", paddingRight: 30 }]}
              value={location}
              onChangeText={setLocation}
              placeholder="Enter your location"
              placeholderTextColor="#555"
              multiline
            />
            <TouchableOpacity onPress={fetchLocation} style={styles.locationButton}>
              <Ionicons name="locate" size={20} color="#FF5A1F" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 20 }} />

        {/* Save Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.saveButton, !hasChanges && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={!hasChanges || saving}
            activeOpacity={0.8}
          >
            {saving ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.saveButtonText}>Save</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111111",
    paddingTop: Platform.OS === "android" ? 60 : 70,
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
  avatarSection: {
    alignItems: "center",
    marginBottom: 40,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#333",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  avatar: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
  },
  cameraButton: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FF5A1F",
    borderWidth: 2,
    borderColor: "#111",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
  },
  locationButton: {
    position: "absolute",
    top: 8,
    right: 8,
    padding: 8,
  },
  formGroup: {
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "MonaSans-Medium",
    marginBottom: 8,
  },
  readOnlyLabel: {
    opacity: 0.5,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1A1A1A",
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
  },
  readOnlyInput: {
    opacity: 0.5,
    backgroundColor: "#151515",
  },
  textInput: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "MonaSans-Medium",
    flex: 1,
    height: "100%",
  },
  inputText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "MonaSans-Medium",
    flex: 1,
  },
  readOnlyText: {
    color: "#888",
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === "ios" ? 30 : 20,
    paddingTop: 10,
  },
  saveButton: {
    backgroundColor: "#FF5A1F",
    borderRadius: 12,
    height: 56,
    justifyContent: "center",
    alignItems: "center",
  },
  saveButtonDisabled: {
    opacity: 0.4,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "MonaSans-SemiBold",
  },
});
