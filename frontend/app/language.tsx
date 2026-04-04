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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useWallet } from "../src/hooks/useWallet";

export default function Language() {
  const router = useRouter();
  const { address, disconnect } = useWallet();

  const [fontsLoaded] = useFonts({
    "MonaSans-Bold": require("../assets/fonts/MonaSans-Bold.ttf"),
    "MonaSans-SemiBold": require("../assets/fonts/MonaSans-SemiBold.ttf"),
    "MonaSans-Medium": require("../assets/fonts/MonaSans-Medium.ttf"),
  });

  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("en-In");

  if (!fontsLoaded) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator color="#000" size="large" />
      </View>
    );
  }

  const handleBack = async () => {
    if (address) {
      await disconnect();
    }
    router.replace("/");
  };

  const handleNext = () => {
    router.push("/profile");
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
              {/* Center Main Illustration */}
              <View style={styles.mainIllustrationContainer}>
                <Image 
                  source={require("../assets/images/img1.png")} 
                  style={styles.img} 
                  resizeMode="contain" 
                />
              </View>

              {/* Language Selection */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Choose Your Language</Text>
                
                <TouchableOpacity 
                  style={styles.dropdownInput} 
                  activeOpacity={0.8}
                  onPress={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                >
                  <Text style={styles.dropdownText}>{selectedLanguage}</Text>
                  <Ionicons name="chevron-down" size={20} color="#FFF" />
                </TouchableOpacity>
                
                {/* Simulated dropdown expansion */}
                {isLangDropdownOpen && (
                  <View style={styles.dropdownOptions}>
                    <TouchableOpacity onPress={() => { setSelectedLanguage("English"); setIsLangDropdownOpen(false); }}>
                      <Text style={styles.dropdownOptionText}>English</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => { setSelectedLanguage("Hindi"); setIsLangDropdownOpen(false); }}>
                      <Text style={styles.dropdownOptionText}>Hindi</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {/* Bottom Area: Dots & Button */}
              <View style={styles.bottomArea}>
                <View style={styles.dotsContainer}>
                  <View style={[styles.dot, styles.dotActive]} />
                  <View style={styles.dot} />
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
    width: 120, // Adjust width based on source aspect ratio
    height: 40,
  },
  mainIllustrationContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  img: {
    width: "100%",
    maxHeight: 300,
  },
  formSection: {
    marginBottom: 40,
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
  dropdownText: {
    color: "#FFF",
    fontFamily: "MonaSans-Medium",
    fontSize: 16,
  },
  dropdownOptions: {
    position: "absolute",
    top: 75,
    left: 0,
    right: 0,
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
  flexView: {
    flex: 1,
    justifyContent: "space-between",
  },
});
