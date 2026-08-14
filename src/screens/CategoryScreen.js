import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from "react-native";
import api from "../services/api";
import ExerciseCard from "../components/ExerciseCard";
import colors from "../theme/colors";

export default function CategoryScreen({ route, navigation }) {
  const { category } = route.params;
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchExercises = useCallback(async () => {
    try {
      const { data } = await api.get(`/exercises?category=${category._id}`);
      setExercises(data);
    } catch (error) {
      console.log("Error fetching exercises", error.message);
    } finally {
      setLoading(false);
    }
  }, [category._id]);

  useEffect(() => {
    navigation.setOptions({ title: category.name });
    fetchExercises();
  }, [fetchExercises, navigation, category.name]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={exercises}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <ExerciseCard
            exercise={item}
            onPress={() => navigation.navigate("WorkoutDetail", { exercise: item })}
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>No exercises in this category yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 16 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background },
  empty: { textAlign: "center", color: colors.subtext, marginTop: 40 },
});
