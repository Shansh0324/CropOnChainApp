import { useFonts } from "expo-font";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { BlackButton } from "../src/components/ui/BlackButton";
import { GlassContainer } from "../src/components/ui/GlassContainer";
import { InputField } from "../src/components/ui/InputField";
import { RoleSelectionCard } from "../src/components/ui/RoleSelectionCard";
import { API_URL } from "../src/config/api";
import { useWallet } from "../src/hooks/useWallet";

type Step = "role" | "contact" | "verify";
type Role = "farmer" | "buyer" | null;

export default function Onboarding() {
  const router = useRouter();
  const { address } = useWallet();

  const [fontsLoaded] = useFonts({
    "MonaSans-Bold": require("../assets/fonts/MonaSans-Bold.ttf"),
    "MonaSans-SemiBold": require("../assets/fonts/MonaSans-SemiBold.ttf"),
    "MonaSans-Medium": require("../assets/fonts/MonaSans-Medium.ttf"),
  });

  const [step, setStep] = useState<Step>("role");
  const [loading, setLoading] = useState(false);

  // Form Data
  const [role, setRole] = useState<Role>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // OTP Data
  const [emailOtp, setEmailOtp] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [userId, setUserId] = useState<string | null>(null);

  if (!fontsLoaded) {
    return <View style={styles.container}><ActivityIndicator color="#000" /></View>;
  }

  // --- Actions ---

  const handleRoleSelect = (selectedRole: Role) => {
    setRole(selectedRole);
    setStep("contact");
  };

  const handleContactSubmit = async () => {
    if (!name || !email || !phone) {
      Alert.alert("Missing Fields", "Please fill out all contact information.");
      return;
    }
    if (!address) {
      Alert.alert("Error", "No wallet address found. Please reconnect MetaMask.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/web3-signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metamaskAddress: address,
          role,
          name,
          email,
          phone,
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setUserId(data.userId);
        setStep("verify");
      } else {
        Alert.alert("Error", data.message || "Failed to submit details.");
      }
    } catch (error) {
      Alert.alert("Error", "Network connection failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySubmit = async () => {
    if (!emailOtp || !phoneOtp) {
      Alert.alert("Missing OTP", "Please enter both Email and Phone OTPs.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          emailOtp,
          phoneOtp,
        }),
      });

      const data = await response.json();
      if (response.ok && data.success && data.verified) {
        // Success! JWT tokens are returned here if full verification is true.
        // In a real app we'd save the token to context/storage.
        Alert.alert("Verified!", "Welcome to CropOnChain.");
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

  // --- Renders ---

  const renderRoleStep = () => (
    <GlassContainer>
      <Text style={styles.title}>Choose Your Path</Text>
      <Text style={styles.subtitle}>Are you here to buy or sell?</Text>

      <RoleSelectionCard
        icon="🌾"
        title="Farmer"
        description="Sell your crops directly on-chain"
        isActive={role === "farmer"}
        onPress={() => handleRoleSelect("farmer")}
      />

      <RoleSelectionCard
        icon="🛒"
        title="Buyer"
        description="Purchase high-quality crops reliably"
        isActive={role === "buyer"}
        onPress={() => handleRoleSelect("buyer")}
      />
    </GlassContainer>
  );

  const renderContactStep = () => (
    <GlassContainer>
      <Text style={styles.title}>Welcome Aboard</Text>
      <Text style={styles.subtitle}>Let's set up your profile</Text>

      <InputField
        placeholder="Full Name"
        value={name}
        onChangeText={setName}
      />
      <InputField
        placeholder="Email Address"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />
      <InputField
        placeholder="Phone Number (e.g. +919876543210)"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      <View style={styles.buttonWrapper}>
        <BlackButton
          label={loading ? "Saving..." : "Continue"}
          onPress={handleContactSubmit}
        />
      </View>
    </GlassContainer>
  );

  const renderVerifyStep = () => (
    <GlassContainer>
      <Text style={styles.title}>Security Check</Text>
      <Text style={styles.subtitle}>Check your email and SMS for codes</Text>

      <InputField
        label={`Email OTP (${email})`}
        placeholder="6-digit Email Code"
        keyboardType="number-pad"
        maxLength={6}
        value={emailOtp}
        onChangeText={setEmailOtp}
      />

      <InputField
        label={`Phone OTP (${phone})`}
        placeholder="6-digit SMS Code"
        keyboardType="number-pad"
        maxLength={6}
        value={phoneOtp}
        onChangeText={setPhoneOtp}
      />

      <View style={styles.buttonWrapper}>
        <BlackButton
          label={loading ? "Verifying..." : "Complete Setup"}
          onPress={handleVerifySubmit}
        />
      </View>
    </GlassContainer>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ImageBackground
        source={require("../assets/images/get-started-bg.jpg")}
        style={styles.background}
        resizeMode="cover"
        blurRadius={step !== "role" ? 10 : 0}
      >
        <View style={styles.overlay}>
          {step === "role" && renderRoleStep()}
          {step === "contact" && renderContactStep()}
          {step === "verify" && renderVerifyStep()}
        </View>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.4)",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontFamily: "MonaSans-Bold",
    fontSize: 28,
    color: "#111",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: "MonaSans-Medium",
    fontSize: 16,
    color: "#555",
    marginBottom: 30,
    textAlign: "center",
  },
  buttonWrapper: {
    marginTop: 10,
    alignItems: "center",
  },
});
