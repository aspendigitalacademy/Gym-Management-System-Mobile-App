import React, {useState, useCallback} from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  Pressable,
  StatusBar,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { getStoredMember } from "../hooks/memberStorage";
import COLORS from "../constants";
import { CommonActions } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../hooks/api";

export default function ProfileScreen({navigation}){

const [loading, setLoading] = useState(true);
  const [member, setMember] = useState([]);
  
const formatDate = (dateString) => {
  if (!dateString) return "";

  const [year, month, day] = dateString.split("-");

  return `${day}/${month}/${year}`;
};
const getPlanBadge = (plan) => {
  switch (plan) {
    case "LifeLong":
      return {
        text: "LIFETIME MEMBER",
        color: "#7B1FA2",
      };

    case "1 Year":
      return {
        text: "ELITE MEMBER",
        color: "#FF8C00",
      };

    case "6 Months":
      return {
        text: "PREMIUM MEMBER",
        color: "#1976D2",
      };

    case "3 Months":
      return {
        text: "STANDARD MEMBER",
        color: "#2E7D32",
      };

    case "1 Month":
      return {
        text: "BASIC MEMBER",
        color: "#616161",
      };

    default:
      return {
        text: "No Admission Plan",
        color: "#9E9E9E",
      };
  }
};
const badge = getPlanBadge(member.plan_type);



const handleLogout = () => {
  Alert.alert(
    "Logout",
    "Are you sure you want to logout?",
    [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await AsyncStorage.removeItem("member");

            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: "Login" }],
              })
            );
          } catch (error) {
            Alert.alert("Error", "Logout failed.");
          }
        },
      },
    ]
  );
};




  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadMember = async () => {
        try {
          const storedMember = await getStoredMember();
          if (isActive) {
            setMember(storedMember);
          }
          console.log(storedMember)
        } catch (error) {
          if (isActive) {
            Alert.alert("Error", "Unable to load member details.");
          }
        } finally {
          if (isActive) {
            setLoading(false);
          }
        }
      };

      loadMember();

      return () => {
        isActive = false;
      };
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

return(

<View style={styles.container}>

<StatusBar
backgroundColor={COLORS.background}
barStyle="light-content"
/>

<ScrollView
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}
            >

<View style={styles.profileCard}>

<Image
source={{uri:member.profile_image}}
style={styles.image}
/>

<Text style={styles.name}>
{member.name}
</Text>

<Text style={styles.id}>
User ID : {member.user_id}
</Text>
<View
  style={[
    styles.planBadge,
    { backgroundColor: badge.color }
  ]}
>
  <Text style={styles.planBadgeText}>
    {badge.text}
  </Text>
</View>
</View>

<View style={styles.card}>

<Item title="Email" value={member.email}/>

<Item title="Phone" value={member.phone}/>

<Item title="Date of Birth" value={formatDate(member.date_of_birth)}/>

<Item title="Gender" value={member.gender}/>
<Item title="Document Type" value={member?.document_type || "--"}/>
<Item title="Joined Date" value={formatDate(member.joined_date)}/>

</View>

<Pressable style={styles.button} onPress={() =>
              navigation.navigate(
                "Edit",
                {
                  member,
                }
              )
            }>
<Text style={styles.buttonText}>
Edit Profile
</Text>
</Pressable>

<Pressable style={styles.button} onPress={() => navigation.navigate("Membership")}>
<Text style={styles.buttonText}>
Membership Details
</Text>
</Pressable>

<Pressable
style={[styles.button,{backgroundColor:"#ff3b30"}]}
 onPress={handleLogout}>
<Text style={styles.buttonText}>
Logout
</Text>
</Pressable>

</ScrollView>

</View>

)

}

function Item({title,value}){

return(

<View style={styles.row}>

<Text style={styles.title}>
{title}
</Text>

<Text style={styles.value}>
{value}
</Text>

</View>

)

}

const newLocal = "";
const styles=StyleSheet.create({

container:{
flex:1,
backgroundColor:COLORS.background,
padding:20
},
content: {
    paddingHorizontal: 18,
    paddingTop: 60,
    paddingBottom: 110,
  },

profileCard:{
alignItems:"center",
marginBottom:25,

},

image:{
width:120,
height:120,
borderRadius:60,
borderWidth:3,
borderColor:COLORS.orange
},

name:{
fontSize:28,
fontWeight:"bold",
color:COLORS.white,
marginTop:15
},

id:{
color:COLORS.orange,
fontWeight:"600",
marginTop:5
},

card:{
backgroundColor:COLORS.card,
borderRadius:20,
padding:20,
borderWidth:1,
borderColor:COLORS.border
},

row:{
marginBottom:18
},

title:{
color:COLORS.orange,
fontSize:14,
fontWeight:"700"
},

value:{
color:COLORS.white,
fontSize:16,
marginTop:4
},

button:{
    top:20,
    backgroundColor: COLORS.card,
    borderRadius: 15,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
},

buttonText:{
color:"#fff",
fontWeight:"700",
fontSize:16
},
planBadge: {
  
  marginTop: 6,
  paddingHorizontal: 14,
  paddingVertical: 6,
  borderRadius: 20,
  
},

planBadgeText: {
  color: "#fff",
  fontSize: 12,
  fontWeight: "700",
  letterSpacing: 1,
},

});