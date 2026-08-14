import React from "react";
import { TouchableOpacity, View, Text, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import colors from "../theme/colors";

export default function ExerciseCard({ exercise, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.thumbPlaceholder}>
        <Ionicons name="play-circle" size={36} color={colors.primary} />
      </View>
      <View style={styles.info}>
        <Text style={styles.title}>{exercise.title}</Text>
        <Text style={styles.meta}>
          {exercise.durationMinutes} min · {exercise.difficulty} · {exercise.caloriesBurned} kcal
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={22} color={colors.subtext} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumbPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  info: { flex: 1 },
  title: { fontSize: 15, fontWeight: "600", color: colors.text },
  meta: { fontSize: 12, color: colors.subtext, marginTop: 4 },
});
