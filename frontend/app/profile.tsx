import { useFonts } from "expo-font";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  SafeAreaView,
  KeyboardAvoidingView,
  Keyboard,
  TouchableWithoutFeedback,
  TextInput,
  Alert,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";

export default function Profile() {
  const router = useRouter();

  const [fontsLoaded] = useFonts({
    "MonaSans-Bold": require("../assets/fonts/MonaSans-Bold.ttf"),
    "MonaSans-SemiBold": require("../assets/fonts/MonaSans-SemiBold.ttf"),
    "MonaSans-Medium": require("../assets/fonts/MonaSans-Medium.ttf"),
  });

  const [name, setName] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [role, setRole] = useState<"farmer" | "buyer" | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);

  // Location state
  const [locationAddress, setLocationAddress] = useState("");
  const [locationCoords, setLocationCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "We need camera roll access to set your profile picture.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const fetchLocation = async () => {
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Location permission denied. Please enter your location manually."
        );
        setLocationLoading(false);
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = position.coords;
      setLocationCoords({ latitude, longitude });

      // Reverse geocode to readable address
      const reverseGeo = await Location.reverseGeocodeAsync({ latitude, longitude });

      if (reverseGeo && reverseGeo.length > 0) {
        const place = reverseGeo[0];
        const parts = [place.city, place.region, place.country].filter(Boolean);
        const address = parts.join(", ") || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        setLocationAddress(address);
      } else {
        setLocationAddress(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      }
    } catch (error) {
      Alert.alert("Error", "Unable to fetch location. Please enter manually.");
    } finally {
      setLocationLoading(false);
    }
  };

  if (!fontsLoaded) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator color="#000" size="large" />
      </View>
    );
  }

  const handleBack = () => {
    router.back();
  };

  const handleNext = () => {
    if (!name.trim()) {
      Alert.alert("Error", "Please enter your name.");
      return;
    }
    if (!pinCode.trim()) {
      Alert.alert("Error", "Please enter your pin code.");
      return;
    }
    if (!role) {
      Alert.alert("Error", "Please select a role.");
      return;
    }
    if (!termsAccepted) {
      Alert.alert("Error", "Please accept the Terms and Conditions.");
      return;
    }
    router.push({
      pathname: "/phone" as any,
      params: {
        name,
        pinCode,
        role,
        profileImage: profileImage || "",
        locationAddress: locationAddress || "",
        locationLat: locationCoords?.latitude?.toString() || "",
        locationLng: locationCoords?.longitude?.toString() || "",
      },
    });
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.container}
        >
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

            <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.flexView}>
              
              <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {/* Profile Circle */}
                <View style={styles.profileCircleWrapper}>
                  <View style={styles.profileCircleContainer}>
                    <View style={styles.profileCircle}>
                      {profileImage ? (
                        <Image source={{ uri: profileImage }} style={styles.profileImagePicked} />
                      ) : (
                        <Ionicons name="person" size={100} color="#3E6169" style={styles.personIcon} />
                      )}
                    </View>
                    <TouchableOpacity style={styles.editIconContainer} onPress={pickImage}>
                      <Ionicons name="pencil" size={14} color="#FFF" />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Form Fields */}
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.inputField}
                    placeholder="Your Name"
                    placeholderTextColor="#7D999F"
                    value={name}
                    onChangeText={setName}
                  />
                </View>

                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.inputField}
                    placeholder="Pin Code"
                    placeholderTextColor="#7D999F"
                    keyboardType="number-pad"
                    value={pinCode}
                    onChangeText={setPinCode}
                  />
                </View>

                {/* Location Input */}
                <View style={styles.inputContainer}>
                  <View style={styles.locationInputRow}>
                    <TextInput
                      style={styles.locationTextInput}
                      placeholder="Your Location"
                      placeholderTextColor="#7D999F"
                      value={locationAddress}
                      onChangeText={(text) => {
                        setLocationAddress(text);
                        // Clear coords if user edits manually
                        if (locationCoords) setLocationCoords(null);
                      }}
                    />
                    <TouchableOpacity
                      style={styles.locationIconBtn}
                      onPress={fetchLocation}
                      disabled={locationLoading}
                      activeOpacity={0.7}
                    >
                      {locationLoading ? (
                        <ActivityIndicator size="small" color="#4ADE80" />
                      ) : (
                        <Ionicons name="locate" size={22} color="#4ADE80" />
                      )}
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Role Selection */}
                <View style={styles.roleContainer}>
                  <TouchableOpacity
                    style={[styles.roleBox, role === "farmer" && styles.roleBoxActive]}
                    onPress={() => setRole("farmer")}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.roleText}>Farmer</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.roleBox, role === "buyer" && styles.roleBoxActive]}
                    onPress={() => setRole("buyer")}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.roleText}>Buyer</Text>
                  </TouchableOpacity>
                </View>

                {/* Checkbox */}
                <TouchableOpacity 
                  style={styles.checkboxContainer} 
                  onPress={() => setTermsAccepted(!termsAccepted)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.checkbox, termsAccepted && styles.checkboxActive]}>
                    {termsAccepted && <Ionicons name="checkmark" size={14} color="#185B68" />}
                  </View>
                  <Text style={styles.checkboxText}>Terms and Conditions</Text>
                </TouchableOpacity>
              </ScrollView>

              {/* Bottom Area: Dots & Button */}
              <View style={styles.bottomArea}>
                <View style={styles.dotsContainer}>
                  <View style={styles.dot} />
                  <View style={[styles.dot, styles.dotActive]} />
                  <View style={styles.dot} />
                  <View style={styles.dot} />
                  <View style={styles.dot} />
                </View>

                <TouchableOpacity 
                  style={styles.nextButton}
                  onPress={handleNext}
                >
                  <Text style={styles.nextButtonText}>Next</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0B262C", 
  },
  container: {
    flex: 1,
  },
  baseScreen: {
    flex: 1,
    backgroundColor: "#0B262C",
    paddingHorizontal: 24,
    paddingTop: 10,
    justifyContent: "space-between",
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
  flexView: {
    flex: 1,
    justifyContent: "space-between",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    alignItems: "center",
    paddingTop: 30,
    paddingBottom: 10,
  },
  profileCircleWrapper: {
    alignItems: "center",
    marginBottom: 35,
  },
  profileCircleContainer: {
    position: "relative",
  },
  profileCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "#2B4750",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    opacity: 0.8,
  },
  personIcon: {
    marginTop: 20,
  },
  profileImagePicked: {
    width: 140,
    height: 140,
    borderRadius: 70,
  },
  editIconContainer: {
    position: "absolute",
    bottom: -5,
    right: 15,
    backgroundColor: "#2B4750",
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#185B68",
  },
  inputContainer: {
    width: "100%",
    marginBottom: 14,
  },
  inputField: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#185B68",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    color: "#FFF",
    fontFamily: "MonaSans-Medium",
    fontSize: 14,
  },
  locationInputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#185B68",
    borderRadius: 12,
    overflow: "hidden",
  },
  locationTextInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
    color: "#FFF",
    fontFamily: "MonaSans-Medium",
    fontSize: 14,
  },
  locationIconBtn: {
    paddingHorizontal: 14,
    paddingVertical: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  roleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 14,
    gap: 16,
  },
  roleBox: {
    flex: 1,
    backgroundColor: "#111",
    borderWidth: 1,
    borderColor: "#185B68",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  roleBoxActive: {
    borderColor: "#23AB49",
    backgroundColor: "#000",
  },
  roleText: {
    color: "#FFF",
    fontFamily: "MonaSans-Medium",
    fontSize: 14,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginTop: 4,
    marginBottom: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: "#3E6169",
    borderRadius: 4,
    marginRight: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxActive: {
    backgroundColor: "#3E6169",
  },
  checkboxText: {
    color: "#3E6169",
    fontFamily: "MonaSans-Medium",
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
