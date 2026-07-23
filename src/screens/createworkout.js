import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import Ionicons from "@expo/vector-icons/Ionicons";
import COLORS from "../constants";
import API from "../hooks/api";

export default function CreateWorkoutScreen({ navigation }) {
  const [formData, setFormData] = useState({
    day: "",
    workout_day: "",
    exercise_name: "",
    sets: "",
    description: "",
  });

  const [image, setImage] = useState(null);

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const pickImage = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission", "Please allow gallery permission.");
      return;
    }

    const result =
  await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.8,
  });

if (!result.canceled) {
  const selectedImage = result.assets[0];

  

  setImage(selectedImage);
}}

const saveWorkout = async () => {
  if (
    !formData.day ||
    !formData.workout_day ||
    !formData.exercise_name ||
    !formData.sets ||
    !formData.description
  ) {
    Alert.alert(
      "Required fields",
      "Please complete all workout details."
    );
    return;
  }

  if (!image) {
    Alert.alert(
      "Image required",
      "Please select a workout image."
    );
    return;
  }

  try {
    const data = new FormData();

    data.append("day", formData.day);
    data.append("workout_day", formData.workout_day);
    data.append("exercise_name", formData.exercise_name);
    data.append("sets", formData.sets);
    data.append("description", formData.description);

    const fileName =
      image.fileName ||
      image.uri.split("/").pop() ||
      "workout.jpg";

    const fileExtension =
      fileName.split(".").pop()?.toLowerCase();

    const mimeType =
      image.mimeType ||
      (fileExtension === "png"
        ? "image/png"
        : "image/jpeg");

    data.append("image", {
      uri: image.uri,
      name: fileName,
      type: mimeType,
    });

    

    const response = await API.post(
      "/activity/",
      data,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    

    Alert.alert(
      "Success",
      "Activity added successfully.",
      [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]
    );

    setFormData({
      day: "",
      workout_day: "",
      exercise_name: "",
      sets: "",
      description: "",
    });

    setImage(null);
  } catch (error) {
    console.log(
      "Workout save error:",
      error.response?.data || error.message
    );

    if (error.response?.status === 400) {
      Alert.alert(
        "Unable to add workout",
        error.response?.data?.message ||
          error.response?.data?.detail ||
          error.response?.data?.non_field_errors?.[0] ||
          "This exercise may already exist for the selected day."
      );
      return;
    }

    Alert.alert(
      "Error",
      "Unable to save workout."
    );
  }
};


  return (
    <View style={styles.screen}>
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
            Add Workout
          </Text>

          <View style={styles.emptySpace} />
        </View>

       

        <Text style={styles.label}>Day</Text>

        <View style={styles.pickerBox}>
          <Picker
            selectedValue={formData.day}
            onValueChange={(value) =>
              handleChange("day", value)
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

        <Text style={styles.label}>Workout Day</Text>

        <View style={styles.pickerBox}>
          <Picker
            selectedValue={formData.workout_day}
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

        <Text style={styles.label}>Activity Name</Text>

        <TextInput
          style={styles.input}
          placeholder="Bench Press"
          placeholderTextColor="#999"
          value={formData.exercise_name}
          onChangeText={(text) =>
            handleChange("exercise_name", text)
          }
        />

        <Text style={styles.label}>Sets</Text>

        <TextInput
          style={styles.input}
          placeholder="4 x 12"
          placeholderTextColor="#999"
          value={formData.sets}
          onChangeText={(text) =>
            handleChange("sets", text)
          }
        />

        <Text style={styles.label}>Description</Text>

        <TextInput
          style={[styles.input, { height: 120 }]}
          placeholder="Exercise description..."
          placeholderTextColor="#999"
          multiline
          textAlignVertical="top"
          value={formData.description}
          onChangeText={(text) =>
            handleChange("description", text)
          }
        />

        <Text style={styles.label}>Workout Image</Text>

        <Pressable
          style={styles.imagePicker}
          onPress={pickImage}
        >
          {image ? (
            <Image
              source={{ uri: image.uri }}
              style={styles.image}
            />
          ) : (
            <>
              <Ionicons
                name="image-outline"
                size={45}
                color={COLORS.orange}
              />
              <Text style={styles.imageText}>
                Choose Workout Image
              </Text>
            </>
          )}
        </Pressable>

        <Pressable
          style={styles.button}
          onPress={saveWorkout}
        >
          <Ionicons
            name="save-outline"
            size={22}
            color="#090909"
          />

          <Text style={styles.buttonText}>
            Save Workout
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#090909",
  },

  content: {
    paddingHorizontal: 18,
    paddingBottom: 110,
    top:40,
    
  },

  heading: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "800",
    marginBottom: 25,
  },

  label: {
    color: "#fff",
    marginBottom: 8,
    fontWeight: "700",
  },

  input: {
    backgroundColor: "#1b1b1b",
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 12,
    paddingHorizontal: 15,
    color: "#fff",
    height: 52,
    marginBottom: 18,
  },

  pickerBox: {
    backgroundColor: "#1b1b1b",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#333",
    marginBottom: 18,
  },

  picker: {
    color: "#fff",
  },

  imagePicker: {
    height: 180,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#ff6600",
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 25,
  },

  image: {
    width: "100%",
    height: "100%",
    borderRadius: 15,
  },

  imageText: {
    color: "#bbb",
    marginTop: 10,
  },

  button: {
    height: 55,
    backgroundColor: "#ff6600",
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
  },

  buttonText: {
    color: "#090909",
    fontWeight: "800",
    fontSize: 17,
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