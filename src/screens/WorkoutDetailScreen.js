// src/screens/WorkoutDetailScreen.js
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";
import { Ionicons } from "@expo/vector-icons";
import api from "../services/api";
import colors from "../theme/colors";

// Default fallback YouTube video ID agar exercise mein na ho
const DEFAULT_YOUTUBE_ID = "IODxDxX7oi4";

export default function WorkoutDetailScreen({ route, navigation }) {
  const { exercise } = route.params;
  const [playing, setPlaying] = useState(true);
  const [completing, setCompleting] = useState(false);

  // Helper function to extract YouTube ID from string or URL
  const getYouTubeId = (urlOrId) => {
    if (!urlOrId) return DEFAULT_YOUTUBE_ID;
    if (urlOrId.length === 11) return urlOrId; // Direct 11-char ID
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = urlOrId.match(regExp);
    return match && match[2].length === 11 ? match[2] : DEFAULT_YOUTUBE_ID;
  };

  const videoId = exercise.youtubeId
    ? getYouTubeId(exercise.youtubeId)
    : getYouTubeId(exercise.videoUrl);

  useEffect(() => {
    navigation.setOptions({ title: exercise.title.toUpperCase() });
  }, [navigation, exercise.title]);

  const onStateChange = useCallback((state) => {
    if (state === "ended") {
      setPlaying(false);
      Alert.alert("🔥 AWESOME SET!", "You finished the video demonstration.");
    }
  }, []);

  const markCompleted = async () => {
    setCompleting(true);
    try {
      await api.post("/progress", { exerciseId: exercise._id });
      Alert.alert("🔥 MISSION COMPLETE", "Exercise recorded in your fitness log.");
    } catch (error) {
      Alert.alert("Error", error.response?.data?.message || "Could not save progress");
    } finally {
      setCompleting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* YouTube Video Player Container */}
      <View style={styles.videoContainer}>
        <YoutubePlayer
          height={220}
          play={playing}
          videoId={videoId}
          onChangeState={onStateChange}
          webViewProps={{
            allowsInlineMediaPlayback: true,
            mediaPlaybackRequiresUserAction: false,
          }}
        />
      </View>

      <View style={styles.content}>
        {/* Title */}
        <Text style={styles.title}>{exercise.title}</Text>

        {/* Badges */}
        <View style={styles.metaRow}>
          <View style={styles.badge}>
            <Ionicons name="time" size={16} color={colors.primary} />
            <Text style={styles.badgeText}>{exercise.durationMinutes} MIN</Text>
          </View>
          <View style={styles.badge}>
            <Ionicons name="flame" size={16} color={colors.secondary} />
            <Text style={styles.badgeText}>{exercise.caloriesBurned} KCAL</Text>
          </View>
          <View style={styles.badge}>
            <Ionicons name="flash" size={16} color={colors.accentYellow || "#FFD166"} />
            <Text style={styles.badgeText}>{exercise.difficulty?.toUpperCase()}</Text>
          </View>
        </View>

        {/* Target Benefit Box */}
        <View style={styles.infoCard}>
          <Text style={styles.sectionHeading}>TARGET & BENEFIT</Text>
          <Text style={styles.description}>{exercise.description}</Text>
        </View>

        {/* Step-by-Step Instructions */}
        <View style={styles.infoCard}>
          <Text style={styles.sectionHeading}>HOW TO PERFORM (PROPER FORM)</Text>
          {exercise.instructions && exercise.instructions.length > 0 ? (
            exercise.instructions.map((step, idx) => (
              <View key={idx} style={styles.stepItem}>
                <Text style={styles.stepNumber}>0{idx + 1}</Text>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.stepText}>
              • Keep your spine neutral, brace your core tightly, and maintain a steady rhythm throughout the full range of motion.
            </Text>
          )}
        </View>

        {/* Complete Button */}
        <TouchableOpacity
          style={[styles.button, completing && { opacity: 0.7 }]}
          onPress={markCompleted}
          disabled={completing}
          activeOpacity={0.85}
        >
          <Ionicons name="checkmark-done-circle" size={24} color="#000" />
          <Text style={styles.buttonText}>
            {completing ? "SAVING..." : "MARK COMPLETED"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  videoContainer: {
    width: "100%",
    height: 220,
    backgroundColor: "#000",
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  content: { padding: 18 },
  title: { fontSize: 22, fontWeight: "900", color: colors.text, marginBottom: 14, letterSpacing: 0.5 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeText: { marginLeft: 6, color: colors.text, fontWeight: "800", fontSize: 12 },
  infoCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  sectionHeading: {
    fontSize: 12,
    fontWeight: "900",
    color: colors.primary,
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  description: { fontSize: 14, color: colors.text, lineHeight: 22 },
  stepItem: { flexDirection: "row", alignItems: "flex-start", marginBottom: 10 },
  stepNumber: { color: colors.primary, fontWeight: "900", fontSize: 13, marginRight: 8, marginTop: 2 },
  stepText: { flex: 1, fontSize: 13, color: colors.subtext, lineHeight: 20 },
  button: {
    flexDirection: "row",
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  buttonText: { color: "#000", fontWeight: "900", marginLeft: 8, fontSize: 16, letterSpacing: 1 },
});