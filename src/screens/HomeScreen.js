// src/screens/HomeScreen.js
import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../services/api";
import CategoryCard from "../components/CategoryCard";
import { useAuth } from "../context/AuthContext";
import colors from "../theme/colors";

export default function HomeScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchCategories = useCallback(async () => {
    try {
      const { data } = await api.get("/categories");
      setCategories(data);
    } catch (error) {
      console.log("Error fetching categories", error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>LETS CRUSH IT, {user?.name?.split(" ")[0]?.toUpperCase() || "WARRIOR"} 🔥</Text>
          <Text style={styles.subtitle}>Select your workout or hit the track</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate("Profile")}>
          <Ionicons name="person-circle-outline" size={38} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* GPS Running Banner */}
      <TouchableOpacity
        style={styles.runningBanner}
        onPress={() => navigation.navigate("Running")}
        activeOpacity={0.85}
      >
        <View>
          <Text style={styles.bannerTitle}>GPS RUNNING & SPRINT</Text>
          <Text style={styles.bannerSubtitle}>Set distance target & auto-alarm</Text>
        </View>
        <Ionicons name="speedometer" size={36} color="#000" />
      </TouchableOpacity>

      <Text style={styles.sectionHeading}>WORKOUT CATEGORIES</Text>

      <FlatList
        data={categories}
        keyExtractor={(item) => item._id}
        numColumns={2}
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <CategoryCard
            category={item}
            onPress={() => navigation.navigate("Category", { category: item })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 16, paddingTop: 50 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  greeting: { fontSize: 20, fontWeight: "900", color: colors.text, letterSpacing: 1 },
  subtitle: { fontSize: 13, color: colors.subtext, marginTop: 3 },
  runningBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 14,
    padding: 18,
    marginBottom: 20,
  },
  bannerTitle: { fontSize: 17, fontWeight: "900", color: "#000", letterSpacing: 0.5 },
  bannerSubtitle: { fontSize: 12, color: "#222", fontWeight: "600", marginTop: 2 },
  sectionHeading: { fontSize: 14, fontWeight: "800", color: colors.subtext, letterSpacing: 1, marginBottom: 10 },
});