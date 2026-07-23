import React, { useEffect, useRef, useState } from "react";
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

function VerifyOtp({ route, navigation }) {
  const { email } = route.params;

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(60);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((previous) => previous - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const handleOtpChange = (value, index) => {
    const number = value.replace(/[^0-9]/g, "");

    const updatedOtp = [...otp];
    updatedOtp[index] = number.slice(-1);
    setOtp(updatedOtp);

    if (number && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (event, index) => {
    if (
      event.nativeEvent.key === "Backspace" &&
      !otp[index] &&
      index > 0
    ) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 6) {
      Alert.alert("Invalid OTP", "Please enter the complete 6-digit OTP");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/verify-otp/", {
        email,
        otp: enteredOtp,
      });

      Alert.alert("Success", "OTP verified successfully");

      navigation.navigate("ResetPassword", {
        memberId: response.data.member_id,
        email,
      });
    } catch (error) {
      Alert.alert(
        "Verification Failed",
        error.response?.data?.error || "Invalid or expired OTP"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      setLoading(true);

      await API.post("/forgot-password/", {
        email,
      });

      setOtp(["", "", "", "", "", ""]);
      setTimer(60);

      inputRefs.current[0]?.focus();

      Alert.alert("Success", "A new OTP has been sent");
    } catch (error) {
      Alert.alert(
        "Error",
        error.response?.data?.error || "Unable to resend OTP"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>🔐</Text>
        </View>

        <Text style={styles.title}>Verify OTP</Text>

        <Text style={styles.description}>
          We sent a 6-digit verification code to
        </Text>

        <Text style={styles.email}>{email}</Text>

        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(reference) => {
                inputRefs.current[index] = reference;
              }}
              style={[
                styles.otpInput,
                digit ? styles.activeOtpInput : null,
              ]}
              value={digit}
              onChangeText={(value) => handleOtpChange(value, index)}
              onKeyPress={(event) => handleKeyPress(event, index)}
              keyboardType="number-pad"
              maxLength={1}
              textAlign="center"
            />
          ))}
        </View>

        <TouchableOpacity
          style={styles.verifyButton}
          onPress={handleVerifyOtp}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.verifyButtonText}>Verify OTP</Text>
          )}
        </TouchableOpacity>

        <View style={styles.resendContainer}>
          <Text style={styles.resendText}>Didn't receive the OTP? </Text>

          {timer > 0 ? (
            <Text style={styles.timerText}>Resend in {timer}s</Text>
          ) : (
            <TouchableOpacity onPress={handleResendOtp}>
              <Text style={styles.resendButton}>Resend OTP</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Change email address</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default VerifyOtp;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111111",
    justifyContent: "center",
    paddingHorizontal: 20,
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

  iconContainer: {
    width: 75,
    height: 75,
    borderRadius: 38,
    backgroundColor: "#fff0e6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  icon: {
    fontSize: 35,
  },

  title: {
   color: COLORS.orange,
    fontSize: 27,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 28,
  },

  description: {
    fontSize: 14,
    color: COLORS.muted,
    textAlign: "center",
  },

  email: {
    fontSize: 15,
    fontWeight: "700",
    color: "#ff6600",
    marginTop: 5,
    marginBottom: 28,
  },

  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 28,
  },

  otpInput: {
    width: 45,
    height: 55,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    fontSize: 21,
    fontWeight: "700",
    color: COLORS.text,
  },

  activeOtpInput: {
    borderColor: "#ff6600",
    
  },

  verifyButton: {
    width: "100%",
    height: 55,
    backgroundColor: "#ff6600",
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 22,
  },

  verifyButtonText: {
    color: "#090909",
    fontSize: 16,
    fontWeight: "800",
  },

  resendContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },

  resendText: {
    color: COLORS.muted,
    fontSize: 14,
  },

  timerText: {
    color: COLORS.muted,
    fontWeight: "600",
  },

  resendButton: {
    color: "#ff6600",
    fontWeight: "800",
  },

  backText: {
    color: COLORS.orange,
    fontSize: 14,
    fontWeight: "600",
  },
});