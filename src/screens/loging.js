import React, {useState, useEffect} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  StatusBar,
  Alert,
} from "react-native";
import COLORS from "../constants";
import API from "../hooks/api";

export default function LoginScreen({ navigation }) {
const [loginData, setLoginData] = useState({
  user_id: "",
  password: "",
});

  
  const handleChange = (field, value) => {
   setLoginData((current) => ({
      ...current,
      [field]: value,
    }));
  };



const handleLogin = async () => {

  if (!loginData.user_id || !loginData.password) {
        Alert.alert("Please enter User ID and Password");

    return;
  }
  //  if (
  //     loginData.user_id === "admin" &&
  //     loginData.password === "admin123"
  //   ) {
  //     localStorage.setItem("role", "Admin");

  //     navigate("/admin");
 

  
  // }
  // if (loginData.user_id === "trainer" &&
  //     loginData.password === "trainer123") {
  //       localStorage.setItem("role", "Trainer");

  //     navigate("/trainer");
    
  // }
   else {

   try {
    const response = await API.post("/login/", loginData);

    const memberData = response.data;

    await AsyncStorage.setItem(
      "member",
      JSON.stringify(memberData)
    );
     navigation.replace("membertab");

    } catch (error) {

    
    Alert.alert(error.response?.data?.message ||
      "Login Failed");


  }}
};


  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.background}
      />

      <View style={styles.header}>
        <Text style={styles.welcome}>Welcome Member</Text>
        <Text style={styles.subtitle}>
          Sign in using your User ID and password
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Member Login</Text>

        <TextInput
          style={styles.input}
          placeholder="User ID"
          value={loginData.user_id}
            onChangeText={(value) => handleChange("user_id", value)}
          placeholderTextColor={COLORS.muted}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={COLORS.muted}
          value={loginData.password}
            onChangeText={(value) => handleChange("password", value)}
          secureTextEntry
        />

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
            ]}
            onPress={handleLogin}
        >
          <Text style={styles.buttonText}>Login</Text>
        </Pressable>

        <View style={styles.registerRow}>
          <Text style={styles.normalText}>Don't have an account? </Text>

          <Pressable onPress={() => navigation?.navigate("register")}>
            <Text style={styles.link}>Register</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 20,
    justifyContent: "center",
  },

  header: {
    marginBottom: 30,
  },

  welcome: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: "800",
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 15,
    marginTop: 8,
    lineHeight: 22,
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

  title: {
    color: COLORS.orange,
    fontSize: 27,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 28,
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

  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },

  buttonText: {
    color: "#090909",
    fontSize: 17,
    fontWeight: "800",
  },

  registerRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },

  normalText: {
    color: COLORS.muted,
    fontSize: 14,
  },

  link: {
    color: COLORS.orange,
    fontSize: 14,
    fontWeight: "700",
  },
});