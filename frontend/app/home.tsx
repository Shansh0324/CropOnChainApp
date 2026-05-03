import { useFonts } from "expo-font";
import React, { useState, useCallback, useEffect } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useWallet } from "../src/hooks/useWallet";
import { apiFetch } from "../src/utils/apiClient";

// New UI Components
import { NewHomeHeader } from "../src/components/home/new_ui/NewHomeHeader";
import { DayDisplayer } from "../src/components/home/new_ui/DayDisplayer";
import { CropPriceCard } from "../src/components/home/new_ui/CropPriceCard";
import { PriceCards, MarketInfoCard } from "../src/components/home/new_ui/PriceCards";

// ─── Types ───────────────────────────────────────────────

export interface CropPriceData {
  crop: string;
  state: string;
  district: string;
  dataLevel: "district" | "state" | "national";
  message: string;
  avgPrice: number;
  minPrice: number;
  maxPrice: number;
  markets: { market: string; price: number }[];
  timestamp: number;
}

export default function HomeScreen() {
  const { isConnected } = useWallet();
  const insets = useSafeAreaInsets();

  // Crop price state — shared between CropPriceCard and PriceCards
  const [priceData, setPriceData] = useState<CropPriceData | null>(null);
  const [priceLoading, setPriceLoading] = useState(true);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [selectedCrop, setSelectedCrop] = useState("Wheat");

  // Load custom fonts
  const [fontsLoaded] = useFonts({
    "MonaSans-Bold": require("../assets/fonts/MonaSans-Bold.ttf"),
    "MonaSans-SemiBold": require("../assets/fonts/MonaSans-SemiBold.ttf"),
    "MonaSans-Medium": require("../assets/fonts/MonaSans-Medium.ttf"),
  });

  const fetchPrices = useCallback(async (crop: string) => {
    setPriceLoading(true);
    setPriceError(null);
    try {
      const response = await apiFetch(`/crop-prices?crop=${encodeURIComponent(crop)}`);
      const json = await response.json();
      if (response.ok && json.success) {
        setPriceData(json.data);
      } else {
        setPriceError(json.message || "Failed to fetch prices");
        setPriceData(null);
      }
    } catch (err: any) {
      setPriceError("Network error. Please try again.");
      setPriceData(null);
    } finally {
      setPriceLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isConnected && fontsLoaded) {
      fetchPrices(selectedCrop);
    }
  }, [selectedCrop, isConnected, fontsLoaded]);

  const handleCropChange = (crop: string) => {
    setSelectedCrop(crop);
  };

  if (!isConnected || !fontsLoaded) {
    return null;
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <NewHomeHeader />
      
      <View style={styles.headerSeparator} />
      
      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContentContainer}
        showsVerticalScrollIndicator={false}
      >
        <DayDisplayer />
        
        <CropPriceCard
          priceData={priceData}
          loading={priceLoading}
          error={priceError}
          selectedCrop={selectedCrop}
          onCropChange={handleCropChange}
          onRetry={() => fetchPrices(selectedCrop)}
        />
        
        <PriceCards
          minPrice={priceData?.minPrice || 0}
          maxPrice={priceData?.maxPrice || 0}
          dataLevel={priceData?.dataLevel || "national"}
          loading={priceLoading}
        />

        <MarketInfoCard
          markets={priceData?.markets || []}
          district={priceData?.district || ""}
          state={priceData?.state || ""}
          dataLevel={priceData?.dataLevel || "national"}
          loading={priceLoading}
        />
        
        <View style={styles.spacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111111",
  },
  separator: {
    height: 1.5,
    backgroundColor: "#333333",
    width: "87%",
    alignSelf: "center",
    marginBottom: 8,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContentContainer: {
    flexGrow: 1,
    paddingBottom: 100,
  },
  spacer: {
    height: 12,
  },
  headerSeparator: {
    position: "absolute",
    top: "17%",
    height: 1.2,
    backgroundColor: "#333",
    width: "89%",
    alignSelf: "center",
  },
});
