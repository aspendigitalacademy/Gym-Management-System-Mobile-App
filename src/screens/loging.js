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
  TouchableOpacity
} from "react-native";
import COLORS from "../constants";
import API from "../hooks/api";
import { Ionicons } from "@expo/vector-icons";

export default function LoginScreen({ navigation }) {
const [loginData, setLoginData] = useState({
  user_id: "",
  password: "",
});
const [showPassword, setShowPassword] = useState(false);
  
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
   if (
      loginData.user_id === "Admin" &&
      loginData.password === "Admin123"
    ) {
     

       navigation.replace("admin");
 

  
  }
  if (loginData.user_id === "Trainer" &&
      loginData.password === "Trainer123") {
        

      navigation.replace("trainer");
    
  }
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
    <View style={styles.screen}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.background}
      />

      <View style={styles.header}>
        <Text style={styles.welcome}>Welcome Infinity Wellness Hub</Text>
        <Text style={styles.subtitle}>
          Sign in using your User ID and password
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Login</Text>

        <TextInput
          style={styles.input}
          placeholder="User ID"
          value={loginData.user_id}
            onChangeText={(value) => handleChange("user_id", value)}
          placeholderTextColor={COLORS.muted}
        />
        <View style={styles.passwordContainer}>
  <TextInput
    style={styles.passinput}
    placeholder="Password"
    placeholderTextColor={COLORS.muted}
    value={loginData.password}
    onChangeText={(value) =>
      handleChange("password", value)
    }
    secureTextEntry={!showPassword}
  />

  <TouchableOpacity
    onPress={() =>
      setShowPassword((current) => !current)
    }
    style={styles.eyeIcon}
    activeOpacity={0.7}
  >
    <Ionicons
      name={showPassword ? "eye-off-outline" : "eye-outline"}
      size={23}
      color={COLORS.muted}
    />
  </TouchableOpacity>
</View>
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
          <Text style={styles.normalText}>Forget your password </Text>
          <TouchableOpacity
  onPress={() => navigation.navigate("ForgotPassword")}
>
  <Text style={{ color: "#FF6B00", fontWeight: "600" }}>
    Forgot Password?
  </Text>
</TouchableOpacity>

          
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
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
  passwordContainer: {
  width: "100%",
  height: 54,
  position: "relative",
  marginBottom: 16,
},

passinput: {
  width: "100%",
  height: "100%",
  backgroundColor: COLORS.card,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: COLORS.border,
  color: COLORS.text,
  paddingLeft: 16,
  paddingRight: 50,
  fontSize: 16,
},

eyeIcon: {
  position: "absolute",
  right: 15,
  top: 0,
  bottom: 0,
  justifyContent: "center",
  alignItems: "center",
  width: 35,
},
});