import React, {useState, useCallback} from "react";
import { useFocusEffect } from "@react-navigation/native";
import { getStoredMember } from "../hooks/memberStorage";
import {
View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  StatusBar,
  Alert,
  ActivityIndicator
} from "react-native";
import COLORS from "../constants";
import API from "../hooks/api";





export default function WorkoutScreen() {
const [workoutDay, setWorkoutDay] = useState(""); 
  const [workouts, setWorkouts] = useState(""); 


  const [completedExercises, setCompletedExercises] = useState([]);

  
  const [loading, setLoading] = useState(true);
    const [member, setMember] = useState(null);
 
 
 
    const fetchActivity = async (userId) => {
  try {
    const response = await API.get(`/member-workout/${userId}/`);
    setWorkouts(response.data.activities) 
    setWorkoutDay(response.data.workout_day);
    
 

  } catch (error) {
    console.log(error);
    
  }
 
}; 
    useFocusEffect(
      useCallback(() => {
        let isActive = true;
  
        const loadMember = async () => {
          try {
            const storedMember = await getStoredMember();
            if (isActive) {
              setMember(storedMember);
            }await fetchActivity(storedMember.user_id)
          } catch (error) {
            if (isActive) {
              Alert.alert("Error", "Unable to load member details.");
            }
          } finally {
            if (isActive) {
              setLoading(false);
            }
          }
        };
  
        loadMember();
  
        return () => {
          isActive = false;
        };
      }, [])
    );
    
    if (loading) {
      return (
        <View style={{
        flex: 1,
        backgroundColor: COLORS.background,
        justifyContent: "center",
        alignItems: "center",
      }}>
          <ActivityIndicator size="large" color="#ff6600" />
        </View>
      );
    }
    

  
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
            source={{ uri: member.profile_image }}
            style={styles.profileImage}
          />
        </View>
        <View style={styles.header}>
          <Text style={styles.title}>Workout Plan</Text>
          <Text style={styles.subtitle}>
            Complete your daily fitness mission.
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
              {workoutDay || "Rest Day"}
            </Text>
            <Text style={styles.missionText}>
              {workouts.length || 0} exercises planned
            </Text>
          </View>

          
        </View>

        <Text style={styles.sectionTitle}>Exercises</Text>

        {workouts.length > 0 ? (workouts.map((exercise, index) => (
                     <View style={styles.exerciseCard} key={index}>
              <Image
                source={{ uri: exercise.image }}
                style={styles.exerciseImage}
              />

              <View style={styles.exerciseContent}>
                <View style={styles.exerciseTop}>
                  <View style={styles.exerciseTitleBox}>
                    <Text style={styles.exerciseName}>
                      {exercise.exercise_name}
                    </Text>

                    <Text style={styles.exerciseSets}>
                      {exercise.sets}
                    </Text>
                  </View>

                  
                </View>

                <Text style={styles.exerciseDescription}>
                  {exercise.description}
                </Text>
              </View>
            </View>
         
        ))):(<Text>Take Rest</Text>)}

        
            </ScrollView>
  </View>
  )
}
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 60,
    paddingBottom: 110,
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