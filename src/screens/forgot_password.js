import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import API from "../hooks/api";
import COLORS from "../constants";

function ForgotPassword({ navigation }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanEmail) {
    Alert.alert("Validation", "Please enter your email address");
    return;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(cleanEmail)) {
    Alert.alert("Validation", "Please enter a valid email address");
    return;
  }

  try {
    setLoading(true);

    const response = await API.post("/forgot-password/", {
      email: cleanEmail,
    });

    console.log("OTP SUCCESS:", response.data);

    Alert.alert(
      "Success",
      response.data?.message || "OTP sent successfully",
      [
        {
          text: "OK",
          onPress: () =>
            navigation.navigate("VerifyOtp", {
              email: cleanEmail,
            }),
        },
      ]
    );
  } catch (error) {
  console.log("OTP STATUS:", error.response?.status);
  console.log("OTP ERROR DATA:", error.response?.data);

  const data = error.response?.data;

  const message =
    typeof data === "object"
      ? data?.message || data?.error
      : "Backend server error. Check Render logs.";

  Alert.alert(
    "Error",
    message || "Unable to send OTP"
  );
} finally {
    setLoading(false);
  }
};

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.iconBox}>
          <Text style={styles.icon}>📧</Text>
        </View>

        <Text style={styles.title}>Forgot Password?</Text>

        <Text style={styles.subtitle}>
          Enter your registered email address. We'll send you a verification
          code to reset your password.
        </Text>

        <TextInput
          placeholder="Enter your email"
          placeholderTextColor="#888"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleSendOTP}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Send OTP</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back to Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default ForgotPassword;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111827",
    justifyContent: "center",
    padding: 20,
  },

  card: {
    width: "100%",
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.border,

    shadowColor: COLORS.orange,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },

  iconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFF2E8",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 20,
  },

  icon: {
    fontSize: 40,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: COLORS.orange,
    textAlign: "center",
  },

  subtitle: {
    textAlign: "center",
    color: COLORS.muted,
    marginVertical: 18,
    lineHeight: 22,
    fontSize: 15,
  },

  input: {
    width: "100%",
    height: 54,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 16,
  },

  button: {
    width: "100%",
    height: 54,
    backgroundColor: COLORS.orange,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },

  buttonText: {
    color: "#090909",
    fontSize: 17,
    fontWeight: "800",
  },

  backText: {
    textAlign: "center",
    marginTop: 25,
    color: "#FF6B00",
    fontWeight: "600",
    fontSize: 15,
  },
});