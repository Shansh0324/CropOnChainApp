import React, { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";

export function DayDisplayer() {
  const days = useMemo(() => {
    const today = new Date();
    const result = [];
    
    // Generate 7 days centered around today
    for (let i = -3; i <= 3; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      
      const isSelected = i === 0;
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dateNum = d.getDate().toString().padStart(2, '0');
      
      result.push({
        day: dayName,
        date: dateNum,
        selected: isSelected
      });
    }
    
    return result;
  }, []);

  return (
    <View style={styles.container}>
      {days.map((item, index) => (
        <View key={index} style={[styles.dayContainer, item.selected && styles.selectedDayContainer]}>
          <Text style={[styles.dayText, item.selected && styles.selectedDayText]}>{item.day}</Text>
          <View style={[styles.dateCircle, item.selected && styles.selectedDateCircle]}>
            <Text style={[styles.dateText, item.selected && styles.selectedDateText]}>{item.date}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 24,
    paddingVertical: 16,
    paddingHorizontal: 8,
    marginHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
    marginTop : 15
  },
  dayContainer: {
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 20,
    width: 44,
  },
  selectedDayContainer: {
    backgroundColor: "#D8B4FE", // Purple pill
  },
  dayText: {
    fontSize: 12,
    color: "#666",
    fontFamily: "MonaSans-Medium",
    marginBottom: 8,
  },
  selectedDayText: {
    color: "#000",
    fontFamily: "MonaSans-SemiBold",
  },
  dateCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  selectedDateCircle: {
    backgroundColor: "#000",
  },
  dateText: {
    fontSize: 14,
    color: "#000",
    fontFamily: "MonaSans-Medium",
  },
  selectedDateText: {
    color: "#fff",
    fontFamily: "MonaSans-SemiBold",
  },
});
