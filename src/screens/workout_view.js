import React, {useState, useCallback, useMemo} from "react";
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
  ActivityIndicator,
  TextInput
} from "react-native";
import COLORS from "../constants";
import API from "../hooks/api";
import Ionicons from "@expo/vector-icons/Ionicons";


const FILTERS = [
  "All",
  "Leg Day",
  "Back Day",
  "Chest Day",
  "Shoulder Day",
  "Arm Day",
  "Cardio & Core",
];


export default function WorkoutView({navigation}) {

  const [workouts, setWorkouts] = useState([]); 
  const [loading, setLoading] = useState(true);
const [search, setSearch] = useState("");
 const [selectedFilter, setSelectedFilter] =
    useState("All");



    const filteredActivity = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return workouts.filter((workout) => {
      const matchesSearch =
        workout.exercise_name
          ?.toLowerCase()
          .includes(searchValue);

      let matchesFilter = true;

      if (selectedFilter === "Leg Day") {
        matchesFilter =
          workout.workout_day === "Leg Day";
      }

      if (selectedFilter === "Back Day") {
        matchesFilter =
          workout.workout_day === "Back Day";
      }

      if (selectedFilter === "Arm Day") {
        matchesFilter =
          workout.workout_day === "Arm Day";
      }

      if (selectedFilter === "Chest Day") {
        matchesFilter =
          workout.workout_day === "Chest Day";
      }
      if (selectedFilter === "Shoulder Day") {
        matchesFilter =
          workout.workout_day === "Shoulder Day";
      }
      if (selectedFilter === "Cardio & Core") {
        matchesFilter =
          workout.workout_day === "Cardio & Core";
      }

      return matchesSearch && matchesFilter;
    });
  }, [workouts, search, selectedFilter]);

const fetchActivity = async () => {
  try {
    setLoading(true);
    const response = await API.get("/activity/view/");
   setWorkouts(response.data);
   console.log(response.data);

  } catch (error) {
    console.log(error);
    
  } finally {
    setLoading(false);
  }
 
};
  const deleteActivity = async (id) => {
   Alert.alert(
    "Delete Activity",
    `Are you sure you want to delete this Activity?`,
    [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
           await API.delete(`/activity/${id}/`);

            

            Alert.alert(
  "Success",
  "Activity deleted successfully.",
  [
    {
      text: "OK",
      onPress: () => navigation.goBack(),
    },
  ]
);
  
  } catch (error) {
    console.error(error);
    Alert.alert("Failed to Delete Activity");

  }},
      },
    ]
  );
};
  
    useFocusEffect(
      useCallback(() => {
        fetchActivity();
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
                <View style={styles.topBar}>
          <Pressable
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons
              name="arrow-back"
              size={23}
              color={COLORS.white}
            />
          </Pressable>

          <Text style={styles.pageTitle}>
            Workout Details
          </Text>

          <View style={styles.emptySpace} />
        </View>
       <View style={styles.header}>
          <Text style={styles.title}>Workout of Infinity Wellness Hub</Text>
          
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dayList}
        >
          
        </ScrollView>

        
<View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={21}
            color={COLORS.muted}
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Search name, ID or phone"
            placeholderTextColor={COLORS.muted}
            value={search}
            onChangeText={setSearch}
          />

          {search !== "" && (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons
                name="close-circle"
                size={21}
                color={COLORS.muted}
              />
            </Pressable>
          )}
        </View>
<ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {FILTERS.map((filter) => {
            const selected =
              selectedFilter === filter;

            return (
              <Pressable
                key={filter}
                style={[
                  styles.filterButton,
                  selected &&
                    styles.selectedFilterButton,
                ]}
                onPress={() =>
                  setSelectedFilter(filter)
                }
              >
                <Text
                  style={[
                    styles.filterText,
                    selected &&
                      styles.selectedFilterText,
                  ]}
                >
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Text style={styles.sectionTitle}>Exercises</Text>

        {filteredActivity.length > 0 ? (filteredActivity.map((exercise, index) => (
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
                 <View style={styles.actionRow}>
  <Pressable
    style={styles.deleteButton}
    onPress={() => deleteActivity(exercise.id)}
  >
    <Ionicons
      name="trash-outline"
      size={20}
      color="#fff"
    />

    <Text style={styles.actionText}>
      Delete
    </Text>
  </Pressable>

</View>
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
  

  
  header: {
    marginBottom: 22,
  },

  title: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: "800",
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
   searchBox: {
    height: 54,
    backgroundColor: COLORS.card,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },

  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: 14,
    paddingHorizontal: 11,
  },

  filterContainer: {
    gap: 10,
    paddingBottom: 22,
  },

  filterButton: {
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  selectedFilterButton: {
    backgroundColor: COLORS.orange,
    borderColor: COLORS.orange,
  },

  filterText: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: "700",
  },

  selectedFilterText: {
    color: "#090909",
  },

  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  resultTitle: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: "800",
  },

  resultCount: {
    color: COLORS.muted,
    fontSize: 12,
  },
  actionRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginTop: 18,
},

editButton: {
  flex: 1,
  height: 45,
  backgroundColor: "#ff9800",
  borderRadius: 10,
  justifyContent: "center",
  alignItems: "center",
  flexDirection: "row",
  marginRight: 8,
},

deleteButton: {
  flex: 1,
  height: 45,
  backgroundColor: "#ff3b30",
  borderRadius: 10,
  justifyContent: "center",
  alignItems: "center",
  flexDirection: "row",
},

actionText: {
  color: "#fff",
  fontWeight: "700",
  marginLeft: 6,
},
topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },

  backButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    justifyContent: "center",
    alignItems: "center",
  },

  pageTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "800",
  },

  emptySpace: {
    width: 43,
  },
});