import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Image,
  Platform,
  StatusBar,
  Alert,
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import COLORS from "../constants";
import API from "../hooks/api";

export default function EditMembers({ route, navigation }) {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [confirmPassword, setConfirmPassword] = useState("");
  const { member } = route.params;

  const [formData, setFormData] = useState({
    id: member.id,
  name: member.name,
  email: member.email,
  countryCode: "+91",
  phone: member.phone,
  date_of_birth: member.date_of_birth,
  gender: member.gender,
    

  });

  const handleChange = (field, value) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const formatDisplayDate = (date) => {
    return date.toLocaleDateString("en-GB");
  };

  const formatApiDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (event, selectedDate) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }

    if (event.type === "dismissed" || !selectedDate) {
      return;
    }

    handleChange("date_of_birth", formatApiDate(selectedDate));
  };

  const pickProfileImage = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission required",
        "Please allow photo access to select a profile image."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0]);
    }
  };


const updateMember = async () => {
  try {
    await API.patch(`/members/${member.id}/`, {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      gender: formData.gender,
      date_of_birth: formData.date_of_birth,
    });

    Alert.alert(
      "Success",
      "Member details updated successfully.",
      [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]
    );
    
    

  } catch (error) {
    console.log(error.response?.data);
    Alert.alert("Failed to update member");
  }
};

  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.background}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.welcome}>Edit Member</Text>

          
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Edit Your Profile</Text>

          <Text style={styles.label}>Full Name</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter your full name"
            placeholderTextColor={COLORS.muted}
            value={formData.name}
            onChangeText={(value) => handleChange("name", value)}
          />

          <Text style={styles.label}>Email Address</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor={COLORS.muted}
            keyboardType="email-address"
            autoCapitalize="none"
            value={formData.email}
            onChangeText={(value) => handleChange("email", value)}
          />

          <Text style={styles.label}>Phone Number</Text>

          <View style={styles.phoneRow}>
            <View style={styles.countryCodeBox}>
              <Picker
                selectedValue={formData.countryCode}
                onValueChange={(value) =>
                  handleChange("countryCode", value)
                }
                dropdownIconColor={COLORS.orange}
                style={styles.countryPicker}
              >
                <Picker.Item label="+91" value="+91" />
                <Picker.Item label="+1" value="+1" />
                <Picker.Item label="+44" value="+44" />
                <Picker.Item label="+971" value="+971" />
              </Picker>
            </View>

            <TextInput
              style={[styles.input, styles.phoneInput]}
              placeholder="Phone number"
              placeholderTextColor={COLORS.muted}
              keyboardType="phone-pad"
              maxLength={10}
              value={formData.phone}
              onChangeText={(value) => handleChange("phone", value)}
            />
          </View>

          <Text style={styles.label}>Date of Birth</Text>

          <Pressable
            style={styles.selectBox}
            onPress={() => setShowDatePicker(true)}
          >
            <Text
              style={[
                styles.selectText,
                !formData.date_of_birth && styles.placeholderText,
              ]}
            >
              {formData.date_of_birth
                ? formatDisplayDate(
                    new Date(`${formData.date_of_birth}T00:00:00`)
                  )
                : "Select date of birth"}
            </Text>

            <Text style={styles.selectIcon}>📅</Text>
          </Pressable>

          {showDatePicker && (
            <DateTimePicker
              value={
                formData.date_of_birth
                  ? new Date(`${formData.date_of_birth}T00:00:00`)
                  : new Date(2000, 0, 1)
              }
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              maximumDate={new Date()}
              onChange={handleDateChange}
            />
          )}

          <Text style={styles.label}>Gender</Text>

          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={formData.gender}
              onValueChange={(value) => handleChange("gender", value)}
              dropdownIconColor={COLORS.orange}
              style={styles.picker}
            >
              <Picker.Item
                label="Select gender"
                value=""
                color={COLORS.muted}
              />
              <Picker.Item label="Male" value="Male" />
              <Picker.Item label="Female" value="Female" />
              <Picker.Item label="Other" value="Other" />
            </Picker>
          </View>

          

          <Text style={styles.label}>Profile Photo</Text>

          <Pressable
            style={styles.imagePicker}
            onPress={pickProfileImage}
          >
            {profileImage ? (
              <Image
                source={{ uri: profileImage.uri }}
                style={styles.profileImage}
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.imageIcon}>＋</Text>
                <Text style={styles.imageText}>
                  Choose profile photo
                </Text>
              </View>
            )}
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.registerButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={updateMember}
          >
            <Text style={styles.registerButtonText}>
              Save Change
            </Text>
          </Pressable>

          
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

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 35,
    paddingBottom: 45,
  },

  header: {
    marginBottom: 28,
  },

  welcome: {
    color: COLORS.white,
    fontSize: 31,
    fontWeight: "800",
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 8,
  },

  card: {
    width: "100%",
    backgroundColor: COLORS.card,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255,102,0,0.28)",
    elevation: 8,
    shadowColor: COLORS.orange,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.18,
    shadowRadius: 14,
  },

  title: {
    color: COLORS.orange,
    fontSize: 25,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 28,
  },

  label: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },

  input: {
    width: "100%",
    height: 52,
    backgroundColor: COLORS.input,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.white,
    paddingHorizontal: 15,
    fontSize: 15,
    marginBottom: 18,
  },

  phoneRow: {
    flexDirection: "row",
    gap: 10,
  },

  countryCodeBox: {
    width: 105,
    height: 52,
    backgroundColor: COLORS.input,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    overflow: "hidden",
  },

  countryPicker: {
    color: COLORS.white,
    width: "100%",
  },

  phoneInput: {
    flex: 1,
  },

  selectBox: {
    width: "100%",
    height: 52,
    backgroundColor: COLORS.input,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 18,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  selectText: {
    color: COLORS.white,
    fontSize: 15,
  },

  placeholderText: {
    color: COLORS.muted,
  },

  selectIcon: {
    fontSize: 18,
  },

  pickerContainer: {
    width: "100%",
    height: 52,
    backgroundColor: COLORS.input,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: 18,
  },

  picker: {
    color: COLORS.white,
    width: "100%",
  },

  errorText: {
    color: COLORS.error,
    fontSize: 13,
    marginTop: -10,
    marginBottom: 16,
  },

  imagePicker: {
    width: "100%",
    height: 145,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.orange,
    borderRadius: 16,
    backgroundColor: COLORS.input,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: 22,
  },

  imagePlaceholder: {
    alignItems: "center",
  },

  imageIcon: {
    color: COLORS.orange,
    fontSize: 38,
    fontWeight: "300",
  },

  imageText: {
    color: COLORS.muted,
    fontSize: 14,
    marginTop: 7,
  },

  profileImage: {
    width: 115,
    height: 115,
    borderRadius: 58,
    borderWidth: 3,
    borderColor: COLORS.orange,
  },

  registerButton: {
    width: "100%",
    height: 54,
    backgroundColor: COLORS.orange,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },

  registerButtonText: {
    color: "#090909",
    fontSize: 17,
    fontWeight: "800",
  },

  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },

  normalText: {
    color: COLORS.muted,
    fontSize: 14,
  },

  loginLink: {
    color: COLORS.orange,
    fontSize: 14,
    fontWeight: "700",
  },
});