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
  TouchableOpacity
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import COLORS from "../constants";
import API from "../hooks/api";


export default function Register({ navigation }) {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [documentImage, setDocumentImage] = useState(null);

  const [confirmPassword, setConfirmPassword] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    countryCode: "",
    phone: "",
    date_of_birth: "",
    gender: "",
    password: "",
    document_type:"",
    admission_status:"",
    admission_amount:"",
    payment_mode:"",
    plan_type:"",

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
const openCamera = async () => {
  const permission = await ImagePicker.requestCameraPermissionsAsync();

  if (!permission.granted) {
    alert("Camera permission is required.");
    return;
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 1,
  });

  if (!result.canceled) {
    setDocumentImage(result.assets[0]);
  }
};

const openGallery = async () => {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    alert("Gallery permission is required.");
    return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 1,
  });

  if (!result.canceled) {
    setDocumentImage(result.assets[0]);
  }
};
const showImagePicker = () => {
  Alert.alert(
    "Upload Document",
    "Choose an option",
    [{
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Take Photo",
        onPress: openCamera,
      },
      {
        text: "Choose from Gallery",
        onPress: openGallery,
      }
      
    ],
    { cancelable: true }
  );
};


  const handleRegister = async () => {
  const requiredFields = [
    "name",
    "email",
    "phone",
    "date_of_birth",
    "gender",
    "password",
    "document_type",
    "admission_status",
    ];

  for (const key of requiredFields) {
    if (!formData[key]?.toString().trim()) {
      Alert.alert(
        "Required field",
        `${key.replaceAll("_", " ")} is required`
      );
      return;
    }
  }

  if (!formData.countryCode) {
    Alert.alert("Required field", "Country code is required");
    return;
  }

  if (formData.password !== confirmPassword) {
    Alert.alert(
      "Password error",
      "Password and confirm password do not match"
    );
    if (formData.admission_status === "Paid") {
    if (
        !formData.admission_amount ||
        !formData.payment_mode ||
        !formData.plan_type
    ) {
        Alert.alert(
            "Required",
            "Please complete all payment details."
        );
        return;
    }
}
    return;
  }

  if (!profileImage?.uri) {
    Alert.alert(
      "Profile image required",
      "Please select a profile photo"
    );
    return;
  }

  const data = new FormData();

  data.append("name", formData.name.trim());
  data.append("email", formData.email.trim().toLowerCase());
  data.append(
    "phone",
    `${formData.countryCode}${formData.phone.trim()}`
  );
  data.append("date_of_birth", formData.date_of_birth);
  data.append("gender", formData.gender);
  data.append("password", formData.password);
  data.append("document_type", formData.document_type);
  data.append("admission_status", formData.admission_status);
  data.append("admission_amount", formData.admission_amount);
  data.append("payment_mode", formData.payment_mode);
  data.append("plan_type", formData.plan_type);

  data.append("profile_image", {
    uri: profileImage.uri,
    name:
      profileImage.fileName ||
      `profile-${Date.now()}.jpg`,
    type:
      profileImage.mimeType ||
      "image/jpeg",
  })
  data.append("document_image", {
    uri: documentImage.uri,
    name:
      documentImage.fileName ||
      `document-${Date.now()}.jpg`,
    type:
      documentImage.mimeType ||
      "image/jpeg",
  })
  
  ;

  try {
    const response = await API.post("/members/create/", data);

    console.log("Registration response:", response.data);

    Alert.alert(
      "Registration successful",
      `Your Member ID is ${response.data.user_id}`,
      [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
          
        },
      ]
    );
  } catch (error) {
    const errors = error.response?.data;

    console.log(
      "Registration error:",
      errors || error.message
    );

    if (!error.response) {
      Alert.alert(
        "Network error",
        "Unable to connect to the server"
      );
      return;
    }

    if (errors?.email) {
      Alert.alert(
        "Registration failed",
        Array.isArray(errors.email)
          ? errors.email[0]
          : String(errors.email)
      );
    } else if (errors?.phone) {
      Alert.alert(
        "Registration failed",
        Array.isArray(errors.phone)
          ? errors.phone[0]
          : String(errors.phone)
      );
    } else if (errors?.profile_image) {
      Alert.alert(
        "Image upload failed",
        Array.isArray(errors.profile_image)
          ? errors.profile_image[0]
          : String(errors.profile_image)
      );
    } else {
      Alert.alert(
        "Registration failed",
        errors?.message ||
          errors?.detail ||
          JSON.stringify(errors) ||
          "Please try again"
      );
    }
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
          <Text style={styles.welcome}>Create Account</Text>

          <Text style={styles.subtitle}>
            Join Infinity Wellness Hub and start your fitness journey.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Member Registration</Text>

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
                  
          <Text style={styles.label}>Password</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter password"
            placeholderTextColor={COLORS.muted}
            secureTextEntry
            value={formData.password}
            onChangeText={(value) => handleChange("password", value)}
          />

          <Text style={styles.label}>Confirm Password</Text>

          <TextInput
            style={styles.input}
            placeholder="Confirm password"
            placeholderTextColor={COLORS.muted}
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          {confirmPassword !== "" &&
            formData.password !== confirmPassword && (
              <Text style={styles.errorText}>
                Passwords do not match
              </Text>
            )}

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

<Text style={styles.label}>Admission Status</Text>

          <View style={styles.pickerContainer}>
            <Picker
  selectedValue={formData.admission_status}
  onValueChange={(value) =>
    setFormData({
      ...formData,
      admission_status: value,
      admission_amount: value === "Unpaid" ? "" : formData.admission_amount,
      payment_mode: value === "Other" ? "" : formData.payment_mode,
      plan_type: value === "Unpaid" ? "" : formData.plan_type,
    })
  }
>
              <Picker.Item
                label="Admission Status"
                value=""
                color={COLORS.muted}
              />
              <Picker.Item label="Paid" value="Paid" />
              <Picker.Item label="Unpaid" value="Unpaid" />
            </Picker>
          </View>
          {formData.admission_status === "Paid" && (
  <>
    <Text style={styles.label}>Admission Amount</Text>
    <TextInput
      style={styles.input}
      placeholder="Enter Admission Amount"
      placeholderTextColor={COLORS.muted}
      value={formData.admission_amount}
      onChangeText={(value) => handleChange("admission_amount", value)}
      keyboardType="numeric"
    />

    <Text style={styles.label}>Payment Method</Text>
    <View style={styles.pickerContainer}>
      <Picker
        selectedValue={formData.payment_mode}
        onValueChange={(value) => handleChange("payment_mode", value)}
      >
        <Picker.Item label="Payment Mode" value="" />
        <Picker.Item label="Cash" value="Cash" />
        <Picker.Item label="UPI" value="UPI" />
        <Picker.Item label="Net Banking" value="Net_Banking" />
      </Picker>
    </View>

    <Text style={styles.label}>Plan Type</Text>
    <View style={styles.pickerContainer}>
      <Picker
        selectedValue={formData.plan_type}
        onValueChange={(value) => handleChange("plan_type", value)}
      >
        <Picker.Item label="Plan Type" value="" />
        <Picker.Item label="LifeLong" value="LifeLong" />
        <Picker.Item label="1 Year" value="1 Year" />
        <Picker.Item label="6 Months" value="6 Months" />
        <Picker.Item label="3 Months" value="3 Months" />
        <Picker.Item label="1 Month" value="1 Month" />
      </Picker>
    </View>
  </>
)}
          <Text style={styles.label}>Document Type</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={formData.document_type}
              onValueChange={(value) => handleChange("document_type", value)}
              dropdownIconColor={COLORS.orange}
              style={styles.picker}
            >
              <Picker.Item
                label="Document Type"
                value=""
                color={COLORS.muted}
              />
              <Picker.Item label="Aadhaar Card" value="AadhaarCard" />
              <Picker.Item label="Pan Card" value="PanCard" />
              <Picker.Item label="Voter Id" value="VoterId" />
              <Picker.Item label="Other" value="Other" />
              
            </Picker>
          </View>

          <TouchableOpacity
  style={styles.uploadButton}
  onPress={showImagePicker}
>
  <Text style={styles.uploadText}>
    📎 Upload Document
  </Text>
</TouchableOpacity>
{documentImage && (
  <Image
    source={{ uri: documentImage.uri }}
    style={styles.previewImage}
  />
)}
          <Pressable
            style={({ pressed }) => [
              styles.registerButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={handleRegister}
          >
            <Text style={styles.registerButtonText}>
              Register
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
  uploadButton: {
  height: 55,
  backgroundColor: "#FF6B00",
  borderRadius: 12,
  justifyContent: "center",
  alignItems: "center",
  marginTop: 15,
  marginBottom: 20,
},

uploadText: {
  color: "#fff",
  fontSize: 16,
  fontWeight: "bold",
},

previewImage: {
  width: "100%",
  height: 180,
  borderRadius: 12,
  marginTop: 15,
  marginBottom: 30,
  resizeMode: "cover",
},
disabledInput: {
    backgroundColor: "#444",
    color: "#888",
    opacity: 0.6,
},
});