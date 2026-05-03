import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

// ─── Types ───────────────────────────────────────────────

interface CropOption {
  name: string;
  hindi: string;
}

interface CropSelectionModalProps {
  visible: boolean;
  onClose: () => void;
  selectedCrop: string;
  onCropSelect: (cropName: string) => void;
}

// ─── Crop Data ───────────────────────────────────────────

export const CROP_CATEGORIES: Record<string, CropOption[]> = {
  cereals: [
    { name: "Wheat", hindi: "गेहूं" },
    { name: "Rice", hindi: "चावल" },
    { name: "Maize", hindi: "मक्का" },
    { name: "Barley", hindi: "जौ" },
    { name: "Bajra", hindi: "बाजरा" },
    { name: "Jowar", hindi: "ज्वार" },
    { name: "Ragi", hindi: "रागी" },
    { name: "Oats", hindi: "जई" }
  ],
  pulses: [
    { name: "Gram", hindi: "चना" },
    { name: "Arhar", hindi: "अरहर (तूर)" },
    { name: "Moong", hindi: "मूंग" },
    { name: "Urad", hindi: "उड़द" },
    { name: "Masoor", hindi: "मसूर" },
    { name: "Peas", hindi: "मटर" }
  ],
  oilseeds: [
    { name: "Soyabean", hindi: "सोयाबीन" },
    { name: "Mustard", hindi: "सरसों" },
    { name: "Groundnut", hindi: "मूंगफली" },
    { name: "Sunflower", hindi: "सूरजमुखी" },
    { name: "Sesame", hindi: "तिल" },
    { name: "Linseed", hindi: "अलसी" },
    { name: "Castor", hindi: "अरंडी" }
  ],
  cash_crops: [
    { name: "Cotton", hindi: "कपास" },
    { name: "Sugarcane", hindi: "गन्ना" },
    { name: "Jute", hindi: "जूट" },
    { name: "Tobacco", hindi: "तंबाकू" }
  ],
  spices: [
    { name: "Chilli", hindi: "मिर्च" },
    { name: "Turmeric", hindi: "हल्दी" },
    { name: "Coriander", hindi: "धनिया" },
    { name: "Cumin", hindi: "जीरा" },
    { name: "Cardamom", hindi: "इलायची" },
    { name: "Black Pepper", hindi: "काली मिर्च" }
  ],
  fruits: [
    { name: "Mango", hindi: "आम" },
    { name: "Banana", hindi: "केला" },
    { name: "Apple", hindi: "सेब" },
    { name: "Orange", hindi: "संतरा" },
    { name: "Grapes", hindi: "अंगूर" },
    { name: "Papaya", "hindi": "पपीता" },
    { name: "Guava", "hindi": "अमरूद" }
  ],
  vegetables: [
    { name: "Potato", hindi: "आलू" },
    { name: "Onion", hindi: "प्याज" },
    { name: "Tomato", "hindi": "टमाटर" },
    { name: "Cabbage", "hindi": "पत्ता गोभी" },
    { name: "Cauliflower", "hindi": "फूलगोभी" },
    { name: "Brinjal", "hindi": "बैंगन" },
    { name: "Okra", "hindi": "भिंडी" }
  ]
};

const CATEGORY_NAMES: Record<string, string> = {
  all: "All",
  cereals: "Cereals",
  pulses: "Pulses",
  oilseeds: "Oilseeds",
  cash_crops: "Cash Crops",
  spices: "Spices",
  fruits: "Fruits",
  vegetables: "Vegetables",
};

// Flatten all crops for search
export const ALL_CROPS: CropOption[] = Object.values(CROP_CATEGORIES).flat();

// ─── Component ───────────────────────────────────────────

export function CropSelectionModal({
  visible,
  onClose,
  selectedCrop,
  onCropSelect,
}: CropSelectionModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const handleCropSelect = (cropName: string) => {
    onCropSelect(cropName);
    onClose();
    setSearchQuery("");
  };

  // Filter crops based on search query and category
  const filteredCrops = useMemo(() => {
    let cropsToFilter = selectedCategory === "all" ? ALL_CROPS : CROP_CATEGORIES[selectedCategory];
    if (searchQuery.trim()) {
      const lowerQuery = searchQuery.toLowerCase();
      cropsToFilter = cropsToFilter.filter(
        (c) => c.name.toLowerCase().includes(lowerQuery) || c.hindi.includes(lowerQuery)
      );
    }
    return cropsToFilter;
  }, [searchQuery, selectedCategory]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Crop</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color="#FFF" />
            </TouchableOpacity>
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#7D999F" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search crops in English or Hindi..."
              placeholderTextColor="#7D999F"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")} style={styles.clearSearchBtn}>
                <Ionicons name="close-circle" size={18} color="#7D999F" />
              </TouchableOpacity>
            )}
          </View>

          {/* Categories Horizontal Scroll */}
          <View style={styles.categoriesWrapper}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesScrollContent}
            >
              {Object.keys(CATEGORY_NAMES).map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryChip,
                    selectedCategory === cat && styles.categoryChipActive,
                  ]}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selectedCategory === cat && styles.categoryTextActive,
                    ]}
                  >
                    {CATEGORY_NAMES[cat]}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Crops List */}
          <ScrollView 
            style={styles.cropsList}
            contentContainerStyle={styles.cropsListContent}
            showsVerticalScrollIndicator={false}
          >
            {filteredCrops.length > 0 ? (
              <View style={styles.cropsGrid}>
                {filteredCrops.map((crop) => (
                  <TouchableOpacity
                    key={crop.name}
                    style={[
                      styles.cropItem,
                      crop.name === selectedCrop && styles.cropItemActive
                    ]}
                    onPress={() => handleCropSelect(crop.name)}
                  >
                    <View style={styles.cropItemLeft}>
                      <View style={[
                        styles.iconCircle, 
                        crop.name === selectedCrop && styles.iconCircleActive
                      ]}>
                        <Ionicons 
                          name="leaf" 
                          size={18} 
                          color={crop.name === selectedCrop ? "#111" : "#888"} 
                        />
                      </View>
                      <Text style={[
                        styles.cropItemText,
                        crop.name === selectedCrop && styles.cropItemTextActive
                      ]}>
                        {crop.name}
                      </Text>
                    </View>
                    
                    <View style={styles.cropItemRight}>
                      <View style={[
                        styles.hindiTag,
                        crop.name === selectedCrop && styles.hindiTagActive
                      ]}>
                        <Text style={[
                          styles.cropItemHindiText,
                          crop.name === selectedCrop && styles.cropItemHindiTextActive
                        ]}>
                          {crop.hindi}
                        </Text>
                      </View>
                      {crop.name === selectedCrop && (
                        <Ionicons name="checkmark-circle" size={24} color="#E9D5FF" />
                      )}
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={styles.noResultsContainer}>
                <Ionicons name="search-outline" size={40} color="#444" />
                <Text style={styles.noResultsText}>No crops found</Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#111111",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: "85%",
    paddingTop: 20,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: "#333",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    color: "#FFF",
    fontSize: 20,
    fontFamily: "MonaSans-SemiBold",
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#222",
    justifyContent: "center",
    alignItems: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1A1A1A",
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 25,
    paddingHorizontal: 16,
    height: 50,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: "#FFF",
    fontFamily: "MonaSans-Medium",
    fontSize: 15,
    height: "100%",
  },
  clearSearchBtn: {
    padding: 4,
  },
  categoriesWrapper: {
    marginBottom: 16,
  },
  categoriesScrollContent: {
    gap: 8,
    paddingRight: 20,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#222",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#333",
  },
  categoryChipActive: {
    backgroundColor: "#E9D5FF",
    borderColor: "#E9D5FF",
  },
  categoryText: {
    color: "#AAA",
    fontSize: 13,
    fontFamily: "MonaSans-Medium",
  },
  categoryTextActive: {
    color: "#111",
    fontFamily: "MonaSans-SemiBold",
  },
  cropsList: {
    flex: 1,
  },
  cropsListContent: {
    paddingBottom: Platform.OS === "ios" ? 40 : 20,
  },
  cropsGrid: {
    flexDirection: "column",
    gap: 12,
  },
  cropItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    backgroundColor: "#1A1A1A",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#222",
  },
  cropItemActive: {
    borderColor: "#E9D5FF",
    backgroundColor: "rgba(124, 58, 237, 0.08)",
  },
  cropItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#222",
    justifyContent: "center",
    alignItems: "center",
  },
  iconCircleActive: {
    backgroundColor: "#E9D5FF",
  },
  cropItemText: {
    color: "#FFF",
    fontSize: 16,
    fontFamily: "MonaSans-SemiBold",
  },
  cropItemTextActive: {
    color: "#E9D5FF",
  },
  cropItemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  hindiTag: {
    backgroundColor: "#222",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#333",
  },
  hindiTagActive: {
    backgroundColor: "rgba(124, 58, 237, 0.2)",
    borderColor: "rgba(124, 58, 237, 0.4)",
  },
  cropItemHindiText: {
    color: "#888",
    fontSize: 13,
    fontFamily: "MonaSans-Medium",
  },
  cropItemHindiTextActive: {
    color: "#D8B4FE",
  },
  noResultsContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 40,
  },
  noResultsText: {
    color: "#666",
    fontSize: 16,
    fontFamily: "MonaSans-Medium",
    marginTop: 12,
  },
});
