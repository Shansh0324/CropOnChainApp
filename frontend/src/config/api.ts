import { Platform } from "react-native";

// On Android Emulator, localhost doesn't work, we use 10.0.2.2
// For actual physical devices using Expo Go on the same WiFi, use your machine's IP (e.g. 192.168.x.x)
const getApiUrl = () => {
    if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
    
    // Default to Android Emulator localhost mapping
    if (Platform.OS === "android") return "http://10.0.2.2:5000/api";
    
    // Default iOS Simulator
    return "http://localhost:5000/api";
};

export const API_URL = getApiUrl();

// Log once at startup so we can debug connectivity
console.log(`📡 API_URL configured as: ${API_URL}`);
