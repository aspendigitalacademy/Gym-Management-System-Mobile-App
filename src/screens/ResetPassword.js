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


function ResetPassword({ route, navigation }) {

  const { memberId } = route.params;

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleResetPassword = async () => {

    if (!password || !confirmPassword) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    try {

      setLoading(true);

      await API.patch(`/members/${memberId}/`, {
        password: password,
      });

      Alert.alert(
        "Success",
        "Password changed successfully",
        [
          {
            text: "Login",
            onPress: () => navigation.replace("Login"),
          },
        ]
      );

    } catch (error) {

      Alert.alert(
        "Error",
        error.response?.data?.error || "Unable to reset password"
      );

    } finally {

      setLoading(false);

    }

  };

  return (

    <View style={styles.container}>

      <View style={styles.card}>

        <Text style={styles.icon}>🔒</Text>

        <Text style={styles.title}>
          Create New Password
        </Text>

        <Text style={styles.subtitle}>
          Your new password must be different from your previous password.
        </Text>

        <TextInput
          placeholder="New Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={styles.input}
        />

        <TextInput
          placeholder="Confirm Password"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          style={styles.input}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleResetPassword}
        >

          {
            loading ?

              <ActivityIndicator color="#fff"/>

              :

              <Text style={styles.buttonText}>
                Reset Password
              </Text>

          }

        </TouchableOpacity>

      </View>

    </View>

  );

}

export default ResetPassword;

const styles = StyleSheet.create({

container:{
flex:1,
justifyContent:"center",
padding:20,
backgroundColor:"#111827",
},

card:{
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

icon:{
fontSize:50,
textAlign:"center",
marginBottom:15,
},

title:{
color: COLORS.orange,
    fontSize: 27,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 15,
},

subtitle:{
textAlign:"center",
marginVertical:15,
color: COLORS.muted,
},

input:{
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

button:{
backgroundColor:"#ff6600",
height:55,
justifyContent:"center",
alignItems:"center",
borderRadius:12,
marginTop:10,
},

buttonText:{
color: "#090909",
fontWeight:"bold",
fontSize:17,
}

});