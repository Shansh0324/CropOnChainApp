import React from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from "react-native-reanimated";
import { useEffect } from "react";

// ─── Types ───────────────────────────────────────────────

interface PriceCardsProps {
  minPrice: number;
  maxPrice: number;
  dataLevel: "district" | "state" | "national";
  loading: boolean;
}

interface MarketInfoCardProps {
  markets: { market: string; price: number }[];
  district: string;
  state: string;
  dataLevel: "district" | "state" | "national";
  loading: boolean;
}

// ─── Animated Progress Bar ───────────────────────────────

function AnimatedBar({ percentage, color }: { percentage: number; color: string }) {
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withTiming(percentage, {
      duration: 700,
      easing: Easing.out(Easing.cubic),
    });
  }, [percentage]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
    height: 6,
    backgroundColor: color,
    borderRadius: 3,
  }));

  return <Animated.View style={animatedStyle} />;
}

// ─── Skeleton Loader ─────────────────────────────────────

function SkeletonCard({ color }: { color: string }) {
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
    <Animated.View style={[styles.card, { backgroundColor: color }, animatedStyle]}>
      <View style={styles.iconContainer} />
      <View style={styles.skeletonCardTitle} />
      <View style={styles.progressBarBg} />
      <View style={styles.progressTextRow}>
        <View style={styles.skeletonProgressText} />
        <View style={styles.skeletonProgressText} />
      </View>
    </Animated.View>
  );
}

// ─── Price Cards Component ───────────────────────────────

export function PriceCards({
  minPrice,
  maxPrice,
  dataLevel,
  loading,
}: PriceCardsProps) {
  const minPct = maxPrice > 0 ? Math.round((minPrice / maxPrice) * 100) : 0;

  const scopeLabel =
    dataLevel === "district"
      ? "District"
      : dataLevel === "state"
      ? "State"
      : "All India";

  const scopeIcon: any =
    dataLevel === "district"
      ? "location-outline"
      : dataLevel === "state"
      ? "map-outline"
      : "globe-outline";

  if (loading) {
    return (
      <View style={styles.container}>
        <SkeletonCard color="#FDE047" />
        <SkeletonCard color="#4ADE80" />
      </View>
    );
  }

  return (
    <>
      <View style={styles.container}>
        {/* Min Price Card */}
        <View style={[styles.card, { backgroundColor: "#FDE047" }]}>
          <View style={styles.iconContainer}>
            <Ionicons name="trending-down-outline" size={20} color="#000" />
          </View>
          <Text style={styles.cardTitle}>Min Price</Text>
          <View style={styles.progressBarBg}>
            <AnimatedBar percentage={minPct} color="#000" />
          </View>
          <View style={styles.progressTextRow}>
            <Text style={styles.progressTextLeft}>₹{minPrice.toLocaleString("en-IN")}</Text>
            <Text style={styles.progressTextRight}>₹{maxPrice.toLocaleString("en-IN")}</Text>
          </View>
        </View>

        {/* Max Price Card */}
        <View style={[styles.card, { backgroundColor: "#4ADE80" }]}>
          <View style={styles.iconContainer}>
            <Ionicons name="trending-up-outline" size={20} color="#000" />
          </View>
          <Text style={styles.cardTitle}>Max Price</Text>
          <View style={styles.progressBarBg}>
            <AnimatedBar percentage={100} color="#000" />
          </View>
          <View style={styles.progressTextRow}>
            <Text style={styles.progressTextLeft}>₹{maxPrice.toLocaleString("en-IN")}</Text>
            <Text style={styles.progressTextRight}>₹{maxPrice.toLocaleString("en-IN")}</Text>
          </View>
        </View>
      </View>

      {/* Market Scope indicator */}
      <View style={styles.scopeContainer}>
        <View style={styles.scopeCard}>
          <Ionicons name={scopeIcon} size={18} color="#E9D5FF" />
          <View>
            <Text style={styles.scopeLabel}>Market Scope</Text>
            <Text style={styles.scopeValue}>{scopeLabel}</Text>
          </View>
        </View>
      </View>
    </>
  );
}

// ─── Market Info Card ────────────────────────────────────

export function MarketInfoCard({
  markets,
  district,
  state,
  dataLevel,
  loading,
}: MarketInfoCardProps) {
  if (loading) {
    return (
      <View style={styles.marketCard}>
        <View style={styles.marketHeader}>
          <Ionicons name="storefront-outline" size={18} color="#FF5A1F" />
          <Text style={styles.marketHeaderText}>Top Markets</Text>
        </View>
        <View style={styles.skeletonTopMarketRow} />
        <View style={styles.skeletonMarketRow} />
        <View style={styles.skeletonMarketRow} />
        <View style={styles.skeletonLocationRow} />
      </View>
    );
  }

  if (markets.length === 0) return null;

  const topMarket = markets[0]; // Highest price market

  return (
    <View style={styles.marketCard}>
      <View style={styles.marketHeader}>
        <Ionicons name="storefront-outline" size={18} color="#FF5A1F" />
        <Text style={styles.marketHeaderText}>Top Markets</Text>
      </View>

      {/* Top market highlight */}
      {topMarket && (
        <View style={styles.topMarketRow}>
          <View style={styles.topMarketBadge}>
            <Ionicons name="trophy-outline" size={14} color="#F59E0B" />
            <Text style={styles.topMarketName}>{topMarket.market}</Text>
          </View>
          <Text style={styles.topMarketPrice}>₹{topMarket.price.toLocaleString("en-IN")}</Text>
        </View>
      )}

      {/* Remaining markets */}
      {markets.slice(1, 5).map((m, i) => (
        <View key={`${m.market}-${i}`} style={styles.marketRow}>
          <Text style={styles.marketLabel}>{m.market}</Text>
          <Text style={styles.marketValue}>₹{m.price.toLocaleString("en-IN")}</Text>
        </View>
      ))}

      {/* Location context */}
      <View style={styles.locationRow}>
        <Text style={styles.locationText}>
          {dataLevel === "district"
            ? `${district}, ${state}`
            : dataLevel === "state"
            ? state
            : "All India"}
        </Text>
      </View>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginBottom: 16,
    gap: 16,
  },
  card: {
    flex: 1,
    borderRadius: 24,
    padding: 20,
    height: 160,
    justifyContent: "flex-end",
    position: "relative",
  },
  iconContainer: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 16,
    color: "#000",
    fontFamily: "MonaSans-SemiBold",
    marginBottom: 12,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: "rgba(0,0,0,0.1)",
    borderRadius: 3,
    marginBottom: 8,
  },
  progressTextRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  progressTextLeft: {
    fontSize: 12,
    color: "#000",
    fontFamily: "MonaSans-SemiBold",
  },
  progressTextRight: {
    fontSize: 12,
    color: "#444",
    fontFamily: "MonaSans-Medium",
  },
  // Market Scope
  scopeContainer: {
    marginHorizontal: 20,
    marginBottom: 16,
  },
  scopeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#1E1E1E",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#333",
  },
  scopeLabel: {
    color: "#888",
    fontSize: 11,
    fontFamily: "MonaSans-Medium",
  },
  scopeValue: {
    color: "#E9D5FF",
    fontSize: 15,
    fontFamily: "MonaSans-SemiBold",
  },
  // Market Info Card
  marketCard: {
    marginHorizontal: 20,
    marginBottom: 24,
    backgroundColor: "#1E1E1E",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#333",
  },
  marketHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  marketHeaderText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "MonaSans-SemiBold",
  },
  topMarketRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: "rgba(245, 158, 11, 0.08)",
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "rgba(245, 158, 11, 0.15)",
  },
  topMarketBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  topMarketName: {
    color: "#F59E0B",
    fontSize: 14,
    fontFamily: "MonaSans-SemiBold",
  },
  topMarketPrice: {
    color: "#F59E0B",
    fontSize: 14,
    fontFamily: "MonaSans-Bold",
  },
  marketRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  marketLabel: {
    color: "#888",
    fontSize: 13,
    fontFamily: "MonaSans-Medium",
  },
  marketValue: {
    color: "#fff",
    fontSize: 13,
    fontFamily: "MonaSans-SemiBold",
  },
  locationRow: {
    marginTop: 12,
    alignItems: "center",
  },
  locationText: {
    color: "#666",
    fontSize: 11,
    fontFamily: "MonaSans-Medium",
  },
  // Skeleton Styles
  skeletonCardTitle: {
    width: 80,
    height: 16,
    backgroundColor: "rgba(0,0,0,0.1)",
    borderRadius: 8,
    marginBottom: 12,
  },
  skeletonProgressText: {
    width: 40,
    height: 12,
    backgroundColor: "rgba(0,0,0,0.1)",
    borderRadius: 4,
  },
  skeletonTopMarketRow: {
    height: 40,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 12,
    marginBottom: 8,
  },
  skeletonMarketRow: {
    height: 20,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 6,
    marginVertical: 6,
  },
  skeletonLocationRow: {
    height: 14,
    width: 120,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 4,
    alignSelf: "center",
    marginTop: 12,
  },
});
