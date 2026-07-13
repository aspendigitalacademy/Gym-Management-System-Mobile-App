import React, { useEffect, useState } from "react";
import {
View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  StatusBar,
  Alert,
} from "react-native";
import COLORS from "../constants";

const workoutData = {
  Monday: {
    title: "Leg Day",
    exercises: [
      {
        id: 1,
        name: "Squats",
        sets: "4 sets × 12 reps",
        description:
          "Keep your chest upright and lower your body until your thighs are parallel to the floor.",
        image:
          "https://images.unsplash.com/photo-1574680096145-d05b474e2155",
      },
      {
        id: 2,
        name: "Leg Press",
        sets: "4 sets × 10 reps",
        description:
          "Push through your heels and avoid locking your knees at the top.",
        image:
          "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e",
      },
      {
        id: 3,
        name: "Walking Lunges",
        sets: "3 sets × 12 reps",
        description:
          "Take controlled steps and keep your front knee aligned with your ankle.",
        image:
          "https://images.unsplash.com/photo-1538805060514-97d9cc17730c",
      },
    ],
  },

  Tuesday: {
    title: "Back Day",
    exercises: [
      {
        id: 1,
        name: "Deadlift",
        sets: "4 sets × 8 reps",
        description:
          "Keep your back straight and drive through your legs while lifting.",
        image:
          "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61",
      },
      {
        id: 2,
        name: "Barbell Row",
        sets: "4 sets × 10 reps",
        description:
          "Pull the bar toward your lower chest while keeping your torso stable.",
        image:
          "https://images.unsplash.com/photo-1581009137042-c552e485697a",
      },
      {
        id: 3,
        name: "Pull Ups",
        sets: "3 sets × 8 reps",
        description:
          "Pull your chest toward the bar and control the downward movement.",
        image:
          "https://images.unsplash.com/photo-1598971639058-a9d2e0f7d31c",
      },
    ],
  },

  Wednesday: {
    title: "Shoulder Day",
    exercises: [
      {
        id: 1,
        name: "Shoulder Press",
        sets: "4 sets × 10 reps",
        description:
          "Press the weights overhead without arching your lower back.",
        image:
          "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e",
      },
      {
        id: 2,
        name: "Lateral Raises",
        sets: "3 sets × 15 reps",
        description:
          "Raise the dumbbells to shoulder height with a slight bend in your elbows.",
        image:
          "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b",
      },
      {
        id: 3,
        name: "Front Raises",
        sets: "3 sets × 12 reps",
        description:
          "Lift the weights in front of your body using controlled movement.",
        image:
          "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61",
      },
    ],
  },

  Thursday: {
    title: "Chest Day",
    exercises: [
      {
        id: 1,
        name: "Bench Press",
        sets: "4 sets × 10 reps",
        description:
          "Lower the bar toward the middle of your chest and press upward.",
        image:
          "https://images.unsplash.com/photo-1534367610501-7f6f61e7552e",
      },
      {
        id: 2,
        name: "Chest Fly",
        sets: "3 sets × 12 reps",
        description:
          "Open your arms slowly and squeeze your chest while bringing them together.",
        image:
          "https://images.unsplash.com/photo-1574680096145-d05b474e2155",
      },
      {
        id: 3,
        name: "Push Ups",
        sets: "3 sets × 15 reps",
        description:
          "Keep your body straight and lower your chest toward the floor.",
        image:
          "https://images.unsplash.com/photo-1598971639058-a9d2e0f7d31c",
      },
    ],
  },

  Friday: {
    title: "Arms Day",
    exercises: [
      {
        id: 1,
        name: "Bicep Curls",
        sets: "4 sets × 12 reps",
        description:
          "Keep your elbows close to your body and avoid swinging the weights.",
        image:
          "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61",
      },
      {
        id: 2,
        name: "Tricep Pushdown",
        sets: "4 sets × 12 reps",
        description:
          "Keep your elbows fixed and fully extend your arms downward.",
        image:
          "https://images.unsplash.com/photo-1581009137042-c552e485697a",
      },
      {
        id: 3,
        name: "Hammer Curls",
        sets: "3 sets × 12 reps",
        description:
          "Hold the dumbbells with your palms facing inward throughout the movement.",
        image:
          "https://images.unsplash.com/photo-1538805060514-97d9cc17730c",
      },
    ],
  },
};

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];


export default function WorkoutScreen() {
 const member = {
    name: "Jasim R",
    userId: "4545",
    plan: "Premium",
    remainingDays: 24,
    attendance: "Present",
    profileImage:
      "https://res.cloudinary.com/vdbgtmdn/image/upload/v1/media/members/image1_awbei9",
  };
const [selectedDay, setSelectedDay] = useState("Thursday");
  const [completedExercises, setCompletedExercises] = useState([]);

  const selectedWorkout = workoutData[selectedDay];

  const toggleExercise = (exerciseId) => {
    setCompletedExercises((current) => {
      if (current.includes(exerciseId)) {
        return current.filter((id) => id !== exerciseId);
      }

      return [...current, exerciseId];
    });
  };
  return (
<View style={styles.screen}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.background}
      />
      <ScrollView
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}
            >
        <View style={styles.memberHeader}>
          <View>
            <Text style={styles.welcome}>Welcome back,</Text>
            <Text style={styles.memberName}>{member.name}</Text>
          </View>

          <Image
            source={{ uri: member.profileImage }}
            style={styles.profileImage}
          />
        </View>
        <View style={styles.header}>
          <Text style={styles.title}>Workout Plan</Text>
          <Text style={styles.subtitle}>
            Select a day and complete your daily fitness mission.
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dayList}
        >
          
        </ScrollView>

        <View style={styles.missionCard}>
          <View>
            <Text style={styles.smallLabel}>
              TODAY'S FITNESS MISSION
            </Text>
            <Text style={styles.missionTitle}>
              {selectedWorkout.title}
            </Text>
            <Text style={styles.missionText}>
              {selectedWorkout.exercises.length} exercises planned
            </Text>
          </View>

          <View style={styles.progressCircle}>
            <Text style={styles.progressValue}>
              {completedExercises.length}/
              {selectedWorkout.exercises.length}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Exercises</Text>

        {selectedWorkout.exercises.map((exercise) => {
          const isCompleted = completedExercises.includes(exercise.id);

          return (
            <View style={styles.exerciseCard} key={exercise.id}>
              <Image
                source={{ uri: exercise.image }}
                style={styles.exerciseImage}
              />

              <View style={styles.exerciseContent}>
                <View style={styles.exerciseTop}>
                  <View style={styles.exerciseTitleBox}>
                    <Text style={styles.exerciseName}>
                      {exercise.name}
                    </Text>

                    <Text style={styles.exerciseSets}>
                      {exercise.sets}
                    </Text>
                  </View>

                  <Pressable
                    style={[
                      styles.completeButton,
                      isCompleted && styles.completedButton,
                    ]}
                    onPress={() => toggleExercise(exercise.id)}
                  >
                    <Text
                      style={[
                        styles.completeButtonText,
                        isCompleted && styles.completedButtonText,
                      ]}
                    >
                      {isCompleted ? "✓" : "Done"}
                    </Text>
                  </Pressable>
                </View>

                <Text style={styles.exerciseDescription}>
                  {exercise.description}
                </Text>
              </View>
            </View>
          );
        })}

        {completedExercises.length ===
          selectedWorkout.exercises.length && (
          <View style={styles.successCard}>
            <Text style={styles.successIcon}>🏆</Text>
            <Text style={styles.successTitle}>
              Workout Completed
            </Text>
            <Text style={styles.successText}>
              Great job! You completed all exercises for{" "}
              {selectedWorkout.title}.
            </Text>
          </View>
        )}
            </ScrollView>
  </View>)
}
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 60,
    paddingBottom: 40,
  },

  memberHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
  },

  welcome: {
    color: COLORS.muted,
    fontSize: 13,
  },

  memberName: {
    color: COLORS.white,
    fontSize: 25,
    fontWeight: "800",
    marginTop: 4,
  },

  profileImage: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderColor: COLORS.orange,
  }, header: {
    marginBottom: 22,
  },

  title: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: "800",
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
  },

  dayList: {
    gap: 10,
    paddingBottom: 22,
  },

  dayButton: {
    width: 58,
    height: 48,
    borderRadius: 13,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },

  activeDayButton: {
    backgroundColor: COLORS.orange,
    borderColor: COLORS.orange,
  },

  dayButtonText: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: "700",
  },

  activeDayButtonText: {
    color: "#090909",
  },

  missionCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255,102,0,0.35)",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
  },

  smallLabel: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.1,
  },

  missionTitle: {
    color: COLORS.orange,
    fontSize: 25,
    fontWeight: "800",
    marginTop: 8,
  },

  missionText: {
    color: COLORS.white,
    fontSize: 13,
    marginTop: 6,
  },

  progressCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 4,
    borderColor: COLORS.orange,
    justifyContent: "center",
    alignItems: "center",
  },

  progressValue: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
  },

  sectionTitle: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: "800",
    marginBottom: 15,
  },

  exerciseCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
    marginBottom: 17,
  },

  exerciseImage: {
    width: "100%",
    height: 180,
    backgroundColor: COLORS.cardLight,
  },

  exerciseContent: {
    padding: 16,
  },

  exerciseTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  exerciseTitleBox: {
    flex: 1,
    paddingRight: 12,
  },

  exerciseName: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: "800",
  },

  exerciseSets: {
    color: COLORS.orange,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 5,
  },

  exerciseDescription: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 14,
  },

  completeButton: {
    minWidth: 58,
    height: 38,
    borderRadius: 10,
    backgroundColor: "rgba(255,102,0,0.15)",
    borderWidth: 1,
    borderColor: COLORS.orange,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 10,
  },

  completedButton: {
    backgroundColor: COLORS.orange,
  },

  completeButtonText: {
    color: COLORS.orange,
    fontSize: 12,
    fontWeight: "800",
  },

  completedButtonText: {
    color: "#090909",
    fontSize: 17,
  },

  successCard: {
    backgroundColor: "rgba(255,102,0,0.12)",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.orange,
    padding: 22,
    alignItems: "center",
    marginTop: 10,
  },

  successIcon: {
    fontSize: 38,
  },

  successTitle: {
    color: COLORS.orange,
    fontSize: 21,
    fontWeight: "800",
    marginTop: 12,
  },

  successText: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 7,
  },
});