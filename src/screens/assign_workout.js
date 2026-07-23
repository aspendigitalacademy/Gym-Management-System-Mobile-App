import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import Ionicons from "@expo/vector-icons/Ionicons";
import COLORS from "../constants";
import API from "../hooks/api";
import { useFocusEffect } from "@react-navigation/native";


export default function AssignActivityScreen({route,
  navigation}) {
  
  const { member } = route.params;
  const [formActivity, setFormActivity] =
useState({
  member_day: "",
  workout_day: "",
  member_id: member.user_id,
    });
  const [activities, setActivities] = useState({
  Monday: "",
  Tuesday: "",
  Wednesday: "",
  Thursday: "",
  Friday: "",
  Saturday: "",
});

  const handleChange = (field, value) => {
    setFormActivity((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAssign = async () => {

  if (
    !formActivity.member_day ||
    !formActivity.workout_day
  ) {
    Alert.alert(
      "Required",
      "Please select both day and workout."
    );
    return;
  }

  const data = new FormData();

  Object.keys(formActivity).forEach((key) => {
    data.append(key, formActivity[key]);
  });

  try {

    await API.post("/assign-workout/", data);
    await fetchAssignedActivities();

    

    Alert.alert(
      "Success",
      "Workout assigned successfully."
    );

    setFormActivity({
      member_day: "",
      workout_day: "",
      member_id: formActivity.member_id,
    });

  } catch (error) {

    console.log(error.response?.data);

    Alert.alert(
      "Error",
      error.response?.data?.error ||
        "Failed to assign workout."
    );
  }
};
const fetchAssignedActivities = async () => {
  try {
    const response = await API.get(
      `/member-alldays-workouts/${member.user_id}/`
    );

    setActivities(response.data);
    console.log(response.data)
  } catch (error) {
    console.log(error.response?.data || error);
  }
};

useFocusEffect(
  useCallback(() => {
    fetchAssignedActivities();
  }, [])
);
  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons
              name="fitness-outline"
              size={28}
              color={COLORS.orange}
            />
          </View>

          <View style={styles.headerText}>
            <Text style={styles.title}>
              Assign Activity
            </Text>

            <Text style={styles.subtitle}>
              Assign a workout plan for each training day.
            </Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.label}>Select Day</Text>

          <View style={styles.pickerContainer}>
            <Ionicons
              name="calendar-outline"
              size={20}
              color={COLORS.orange}
            />

            <Picker
            selectedValue={formActivity.member_day}
            onValueChange={(value) =>
              handleChange("member_day", value)
            }
            dropdownIconColor={COLORS.orange}
            style={styles.picker}
          >
            <Picker.Item label="Select Day" value="" />
            <Picker.Item label="Monday" value="Monday" />
            <Picker.Item label="Tuesday" value="Tuesday" />
            <Picker.Item label="Wednesday" value="Wednesday" />
            <Picker.Item label="Thursday" value="Thursday" />
            <Picker.Item label="Friday" value="Friday" />
            <Picker.Item label="Saturday" value="Saturday" />
             </Picker>
          </View>

          <Text style={styles.label}>
            Select Workout
          </Text>

          <View style={styles.pickerContainer}>
            <Ionicons
              name="barbell-outline"
              size={20}
              color={COLORS.orange}
            />

           <Picker
            selectedValue={formActivity.workout_day}
            onValueChange={(value) =>
              handleChange("workout_day", value)
            }
            dropdownIconColor={COLORS.orange}
            style={styles.picker}
          >
            <Picker.Item label="Selected Workout Day" value="" />
            <Picker.Item label="Leg Day" value="Leg Day" />
            <Picker.Item label="Back Day" value="Back Day" />
            <Picker.Item label="Chest Day" value="Chest Day" />
            <Picker.Item label="Shoulder Day" value="Shoulder Day" />
            <Picker.Item label="Arm Day" value="Arm Day" />
            <Picker.Item label="Cardio & Core" value="Cardio & Core" />
             </Picker>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.assignButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={handleAssign}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={22}
              color="#090909"
            />

            <Text style={styles.assignButtonText}>
              Assign Activity
            </Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>
          Weekly Assigned Activities
        </Text>

        <View style={styles.tableCard}>
          <View style={styles.tableHeader}>
            <Text style={styles.dayHeader}>Day</Text>

            <Text style={styles.activityHeader}>
              Assigned Activity
            </Text>
          </View>

          

        
             {[
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
].map((day) => (
  <View key={day} style={styles.tableRow}>
    <View style={styles.dayColumn}>
      <Ionicons
        name="calendar-outline"
        size={17}
        color={COLORS.orange}
      />

      <Text style={styles.dayText}>{day}</Text>
    </View>

    <View style={styles.activityColumn}>
      <Text style={styles.activityText}>
        {activities[day] || "Not Assigned"}
      </Text>
    </View>
  </View>
))}
          
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 55,
    paddingBottom: 110,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
  },

  headerIcon: {
    width: 55,
    height: 55,
    borderRadius: 17,
    backgroundColor: "rgba(255,102,0,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },

  headerText: {
    flex: 1,
    marginLeft: 14,
  },

  title: {
    color: COLORS.white,
    fontSize: 27,
    fontWeight: "800",
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
  },

  formCard: {
    backgroundColor: COLORS.card,
    borderRadius: 21,
    padding: 19,
    borderWidth: 1,
    borderColor: "rgba(255,102,0,0.3)",
    marginBottom: 28,
  },

  label: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },

  pickerContainer: {
    height: 55,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 14,
    marginBottom: 18,
    overflow: "hidden",
  },

  picker: {
    flex: 1,
    color: COLORS.white,
  },

  assignButton: {
    height: 54,
    backgroundColor: COLORS.orange,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 3,
  },

  assignButtonText: {
    color: "#090909",
    fontSize: 16,
    fontWeight: "800",
  },

  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },

  sectionTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 14,
  },

  tableCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },

  tableHeader: {
    flexDirection: "row",
    backgroundColor: "rgba(255,102,0,0.12)",
    paddingVertical: 14,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  dayHeader: {
    width: "42%",
    color: COLORS.orange,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },

  activityHeader: {
    flex: 1,
    color: COLORS.orange,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },

  tableRow: {
    minHeight: 67,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  lastRow: {
    borderBottomWidth: 0,
  },

  dayColumn: {
    width: "42%",
    flexDirection: "row",
    alignItems: "center",
  },

  dayIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "rgba(255,102,0,0.12)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 9,
  },

  dayText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "700",
  },

  activityColumn: {
    flex: 1,
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  activityText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "800",
    flex: 1,
  },

  notAssignedText: {
    color: COLORS.muted,
    fontSize: 12,
  },

  removeButton: {
    paddingLeft: 8,
  },
});