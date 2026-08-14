import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import colors from "../theme/colors";

export default function CategoryCard({ category, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: category.color || colors.primary }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Ionicons name={category.icon || "fitness"} size={32} color={colors.white} />
      <Text style={styles.title}>{category.name}</Text>
      <Text style={styles.desc}>{category.description}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    padding: 18,
    margin: 8,
    minHeight: 140,
    justifyContent: "space-between",
  },
  title: { color: "#fff", fontSize: 18, fontWeight: "700", marginTop: 10 },
  desc: { color: "#fff", fontSize: 12, opacity: 0.9, marginTop: 4 },
});
