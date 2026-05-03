import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { CropSelectionModal } from "../../common/CropSelectionModal";

const AnimatedPath = Animated.createAnimatedComponent(Path);

// ─── Types ───────────────────────────────────────────────

interface CropPriceData {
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

interface CropPriceCardProps {
  priceData: CropPriceData | null;
  loading: boolean;
  error: string | null;
  selectedCrop: string;
  onCropChange: (crop: string) => void;
  onRetry: () => void;
}

// ─── Skeleton Loader ─────────────────────────────────────

function SkeletonLoader() {
  const opacity = useSharedValue(0.5);
  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 800 }),
        withTiming(0.5, { duration: 800 })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[styles.skeletonWrapper, animatedStyle]}>
      <View style={styles.skeletonTitle} />
      <View style={styles.skeletonBadge} />
      <View style={styles.gaugeWrapper}>
        <View style={styles.gaugeContainer}>
          <Svg width={240} height={120} viewBox="0 0 240 120">
            <Path
              d="M 20 110 A 100 100 0 0 1 220 110"
              fill="none"
              stroke="rgba(0,0,0,0.06)"
              strokeWidth={20}
              strokeLinecap="round"
            />
          </Svg>
          <View style={styles.gaugeInner}>
            <View style={styles.skeletonGaugeValue} />
            <View style={styles.skeletonGaugeLabel} />
          </View>
        </View>
        <View style={styles.gaugeMinMax}>
          <View style={styles.skeletonMinMaxText} />
          <View style={styles.skeletonMinMaxText} />
        </View>
      </View>
    </Animated.View>
  );
}

// ─── Component ───────────────────────────────────────────

export function CropPriceCard({
  priceData,
  loading,
  error,
  selectedCrop,
  onCropChange,
  onRetry,
}: CropPriceCardProps) {
  const [modalVisible, setModalVisible] = useState(false);

  // SVG Gauge metrics
  const RADIUS = 100;
  const CIRCUMFERENCE = Math.PI * RADIUS;
  // Progress value from 0 to 1
  const gaugeProgress = useSharedValue(0);

  useEffect(() => {
    if (priceData) {
      const { avgPrice, maxPrice } = priceData;
      const pct = maxPrice > 0 ? Math.min((avgPrice / maxPrice), 1) : 0;
      gaugeProgress.value = withTiming(pct, {
        duration: 1000,
        easing: Easing.out(Easing.cubic),
      });
    } else {
      gaugeProgress.value = withTiming(0, { duration: 300 });
    }
  }, [priceData]);

  const handleCropSelect = (cropName: string) => {
    onCropChange(cropName);
  };

  // Animated stroke dash offset
  const animatedProps = useAnimatedProps(() => {
    return {
      strokeDashoffset: CIRCUMFERENCE - gaugeProgress.value * CIRCUMFERENCE,
    };
  });

  // Data level badge color
  const getLevelColor = () => {
    switch (priceData?.dataLevel) {
      case "district": return "#16A34A";
      case "state": return "#D97706";
      default: return "#7C3AED";
    }
  };

  return (
    <View style={styles.wrapper}>
      {/* Section Title + Crop Selector */}
      <View style={styles.titleRow}>
        <Text style={styles.sectionTitle}>Track Crop Prices</Text>
        <TouchableOpacity
          style={styles.cropSelector}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="leaf" size={14} color="#E9D5FF" />
          <Text style={styles.cropSelectorText}>{selectedCrop}</Text>
          <Ionicons name="chevron-down" size={14} color="#aaa" />
        </TouchableOpacity>
      </View>

      {/* Main Card */}
      <View style={styles.card}>
        {loading ? (
          <SkeletonLoader />
        ) : error ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle-outline" size={36} color="#EF4444" />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={styles.cardTitle}>{priceData?.crop || selectedCrop}</Text>

            {/* Data level badge */}
            <View style={[styles.levelBadge, { backgroundColor: getLevelColor() + "22", borderColor: getLevelColor() + "44" }]}>
              <View style={[styles.levelDot, { backgroundColor: getLevelColor() }]} />
              <Text style={[styles.levelText, { color: getLevelColor() }]}>
                {priceData?.dataLevel === "district" ? "District" : priceData?.dataLevel === "state" ? "State" : "India"}
              </Text>
            </View>

            {/* Semi-circle Gauge using SVG */}
            <View style={styles.gaugeWrapper}>
              <View style={styles.gaugeContainer}>
                <Svg width={240} height={130} viewBox="0 0 240 130">
                  {/* Background Track (dim opacity) */}
                  <Path
                    d="M 20 110 A 100 100 0 0 1 220 110"
                    fill="none"
                    stroke="rgba(0,0,0,0.1)"
                    strokeWidth={20}
                    strokeLinecap="round"
                  />
                  {/* Foreground Animated Track (black) */}
                  <AnimatedPath
                    d="M 20 110 A 100 100 0 0 1 220 110"
                    fill="none"
                    stroke="#111111"
                    strokeWidth={20}
                    strokeLinecap="round"
                    strokeDasharray={Math.PI * 100}
                    animatedProps={animatedProps}
                  />
                </Svg>
                
                {/* Inner Text */}
                <View style={styles.gaugeInner}>
                  <Text style={styles.gaugeValue}>
                    ₹{priceData?.avgPrice?.toLocaleString("en-IN") || "0"}
                  </Text>
                  <Text style={styles.gaugeLabel}>Avg Market Price</Text>
                </View>
              </View>

              {/* Min / Max */}
              <View style={styles.gaugeMinMax}>
                <Text style={styles.gaugeMinMaxText}>
                  ₹{priceData?.minPrice?.toLocaleString("en-IN") || "0"}
                </Text>
                <Text style={styles.gaugeMinMaxText}>
                  ₹{priceData?.maxPrice?.toLocaleString("en-IN") || "0"}
                </Text>
              </View>
            </View>

            {/* Context message */}
            {priceData?.message && (
              <View style={styles.messageBadge}>
                <Ionicons name="location-outline" size={12} color="#7C3AED" />
                <Text style={styles.messageText} numberOfLines={1}>
                  {priceData.message}
                </Text>
              </View>
            )}
          </>
        )}
      </View>

      {/* Crop Selection Modal */}
      <CropSelectionModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        selectedCrop={selectedCrop}
        onCropSelect={handleCropSelect}
      />
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 20,
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 18,
    fontFamily: "MonaSans-SemiBold",
  },
  cropSelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#222",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: "#333",
  },
  cropSelectorText: {
    color: "#fff",
    fontSize: 13,
    fontFamily: "MonaSans-Medium",
  },
  card: {
    backgroundColor: "#E9D5FF",
    borderRadius: 24,
    padding: 20,
    minHeight: 240,
    position: "relative",
  },
  cardTitle: {
    fontSize: 16,
    color: "#000",
    fontFamily: "MonaSans-SemiBold",
  },
  levelBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 6,
    borderWidth: 1,
  },
  levelDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  levelText: {
    fontSize: 11,
    fontFamily: "MonaSans-SemiBold",
  },
  gaugeWrapper: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
  },
  gaugeContainer: {
    width: 240,
    height: 120,
    position: "relative",
    alignItems: "center",
  },
  gaugeInner: {
    position: "absolute",
    bottom: 10,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  gaugeValue: {
    fontSize: 26,
    color: "#000",
    fontFamily: "MonaSans-Bold",
  },
  gaugeLabel: {
    fontSize: 13,
    color: "#444",
    fontFamily: "MonaSans-Medium",
  },
  gaugeMinMax: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: 240,
    marginTop: 0,
  },
  gaugeMinMaxText: {
    fontSize: 12,
    color: "#444",
    fontFamily: "MonaSans-Medium",
  },
  messageBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "center",
    marginTop: 12,
    backgroundColor: "rgba(124, 58, 237, 0.1)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  messageText: {
    fontSize: 11,
    color: "#5B21B6",
    fontFamily: "MonaSans-Medium",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 200,
    gap: 10,
  },
  errorText: {
    color: "#991B1B",
    fontSize: 14,
    fontFamily: "MonaSans-Medium",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#7C3AED",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 16,
    marginTop: 4,
  },
  retryText: {
    color: "#fff",
    fontSize: 13,
    fontFamily: "MonaSans-SemiBold",
  },
  // Skeleton Styles
  skeletonWrapper: {
    flex: 1,
    paddingTop: 4,
  },
  skeletonTitle: {
    width: 100,
    height: 18,
    backgroundColor: "rgba(0,0,0,0.08)",
    borderRadius: 8,
  },
  skeletonBadge: {
    width: 60,
    height: 20,
    backgroundColor: "rgba(0,0,0,0.08)",
    borderRadius: 8,
    marginTop: 8,
  },
  skeletonGaugeValue: {
    width: 80,
    height: 28,
    backgroundColor: "rgba(0,0,0,0.08)",
    borderRadius: 8,
    marginBottom: 6,
  },
  skeletonGaugeLabel: {
    width: 100,
    height: 14,
    backgroundColor: "rgba(0,0,0,0.08)",
    borderRadius: 4,
  },
  skeletonMinMaxText: {
    width: 40,
    height: 14,
    backgroundColor: "rgba(0,0,0,0.08)",
    borderRadius: 4,
  },
});
