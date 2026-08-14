import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import colors from "../theme/colors";

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProgress = useCallback(async () => {
    try {
      const { data } = await api.get("/progress");
      setProgress(data);
    } catch (error) {
      console.log("Error fetching progress", error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  return (
    <View style={styles.container}>
      <View style={styles.profileHeader}>
        <Ionicons name="person-circle" size={70} color={colors.primary} />
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <Text style={styles.sectionTitle}>Completed Workouts ({progress.length})</Text>

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={progress}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View style={styles.progressCard}>
              <Ionicons name="checkmark-circle" size={22} color={colors.success} />
              <View style={{ marginLeft: 10 }}>
                <Text style={styles.progressTitle}>{item.exercise?.title}</Text>
                <Text style={styles.progressDate}>
                  {new Date(item.completedAt).toLocaleDateString()}
                </Text>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>No workouts completed yet. Get moving!</Text>
          }
        />
      )}

      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Ionicons name="log-out-outline" size={20} color={colors.danger} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20, paddingTop: 50 },
  profileHeader: { alignItems: "center", marginBottom: 24 },
  name: { fontSize: 20, fontWeight: "700", color: colors.text, marginTop: 8 },
  email: { fontSize: 13, color: colors.subtext },
  sectionTitle: { fontSize: 15, fontWeight: "600", color: colors.text, marginBottom: 12 },
  progressCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  progressTitle: { fontSize: 14, fontWeight: "600", color: colors.text },
  progressDate: { fontSize: 12, color: colors.subtext, marginTop: 2 },
  empty: { textAlign: "center", color: colors.subtext, marginTop: 20 },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    marginTop: 10,
  },
  logoutText: { color: colors.danger, marginLeft: 8, fontWeight: "600" },
});
