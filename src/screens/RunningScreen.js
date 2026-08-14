// src/screens/RunningScreen.js
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import * as Location from "expo-location";
import { createAudioPlayer } from "expo-audio"; // <-- Modern Audio API
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import colors from "../theme/colors";

// Distance formula (Haversine in km)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export default function RunningScreen() {
  const [targetKm, setTargetKm] = useState("2.0");
  const [distanceRan, setDistanceRan] = useState(0);
  const [isTracking, setIsTracking] = useState(false);
  const [targetReached, setTargetReached] = useState(false);

  const prevLocationRef = useRef(null);
  const locationSubRef = useRef(null);
  const audioPlayerRef = useRef(null);

  // Play alarm sound using modern expo-audio
  const triggerAlarm = async () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const player = createAudioPlayer({
        uri: "https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg",
      });
      player.loop = true;
      player.play();
      audioPlayerRef.current = player;
    } catch (e) {
      console.log("Audio play error:", e);
    }
  };

  const stopAlarm = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.remove();
      audioPlayerRef.current = null;
    }
    setTargetReached(false);
  };

  const startRun = async () => {
    const target = parseFloat(targetKm);
    if (isNaN(target) || target <= 0) {
      Alert.alert("Invalid Goal", "Please enter a valid target distance in KM.");
      return;
    }

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "Location permission is required to track your run.");
      return;
    }

    setDistanceRan(0);
    setTargetReached(false);
    setIsTracking(true);
    prevLocationRef.current = null;

    locationSubRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 2000,
        distanceInterval: 3,
      },
      (loc) => {
        const { latitude, longitude } = loc.coords;

        if (prevLocationRef.current) {
          const added = calculateDistance(
            prevLocationRef.current.latitude,
            prevLocationRef.current.longitude,
            latitude,
            longitude
          );

          setDistanceRan((prev) => {
            const updated = prev + added;
            if (updated >= target && !targetReached) {
              setTargetReached(true);
              triggerAlarm();
              stopRun();
              Alert.alert("🎯 TARGET CRUSHED!", `You completed your ${target} KM run!`);
            }
            return updated;
          });
        }

        prevLocationRef.current = { latitude, longitude };
      }
    );
  };

  const stopRun = () => {
    if (locationSubRef.current) {
      locationSubRef.current.remove();
      locationSubRef.current = null;
    }
    setIsTracking(false);
  };

  useEffect(() => {
    return () => {
      if (locationSubRef.current) locationSubRef.current.remove();
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current.remove();
      }
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>RUNNING TRACKER</Text>
      <Text style={styles.subtext}>Set your target and push your limits</Text>

      {/* Target Setting Box */}
      <View style={styles.targetCard}>
        <Text style={styles.label}>TARGET DISTANCE (KM)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={targetKm}
          onChangeText={setTargetKm}
          editable={!isTracking}
          placeholder="e.g. 2.5"
          placeholderTextColor={colors.subtext}
        />
      </View>

      {/* Distance Display */}
      <View style={styles.displayCircle}>
        <Text style={styles.distanceText}>{distanceRan.toFixed(2)}</Text>
        <Text style={styles.unitText}>KM COMPLETED</Text>
        <Text style={styles.goalText}>Target: {parseFloat(targetKm) || 0} KM</Text>
      </View>

      {/* Controls */}
      {targetReached && (
        <TouchableOpacity style={styles.alarmStopBtn} onPress={stopAlarm}>
          <Ionicons name="volume-mute" size={24} color="#000" />
          <Text style={styles.alarmStopText}>STOP ALARM</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={[styles.mainBtn, isTracking ? styles.stopBtn : styles.startBtn]}
        onPress={isTracking ? stopRun : startRun}
      >
        <Ionicons name={isTracking ? "stop" : "play"} size={26} color="#000" />
        <Text style={styles.mainBtnText}>{isTracking ? "STOP RUN" : "START SPRINT"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20, alignItems: "center" },
  headerTitle: { fontSize: 24, fontWeight: "900", color: colors.primary, letterSpacing: 1.5, marginTop: 20 },
  subtext: { color: colors.subtext, fontSize: 13, marginBottom: 25 },
  targetCard: {
    width: "100%",
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 25,
  },
  label: { color: colors.primary, fontSize: 12, fontWeight: "800", letterSpacing: 1, marginBottom: 8 },
  input: {
    backgroundColor: "#0F0F12",
    borderRadius: 10,
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  displayCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 4,
    borderColor: colors.primary,
    backgroundColor: "#121215",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 20,
  },
  distanceText: { fontSize: 48, fontWeight: "900", color: colors.white },
  unitText: { fontSize: 12, fontWeight: "700", color: colors.primary, letterSpacing: 1 },
  goalText: { fontSize: 13, color: colors.subtext, marginTop: 6 },
  mainBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    padding: 16,
    borderRadius: 14,
    marginTop: "auto",
    marginBottom: 20,
  },
  startBtn: { backgroundColor: colors.primary },
  stopBtn: { backgroundColor: colors.secondary },
  mainBtnText: { color: "#000", fontWeight: "900", fontSize: 16, letterSpacing: 1, marginLeft: 8 },
  alarmStopBtn: {
    flexDirection: "row",
    backgroundColor: colors.secondary,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    marginBottom: 10,
  },
  alarmStopText: { color: "#000", fontWeight: "900", fontSize: 15, marginLeft: 8 },
});