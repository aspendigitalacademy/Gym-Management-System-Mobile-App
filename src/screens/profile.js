import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  Pressable,
  StatusBar,
} from "react-native";

const COLORS = {
  background:"#070707",
  card:"#151515",
  orange:"#ff6600",
  white:"#fff",
  muted:"#999",
  border:"#2b2b2b"
};

export default function ProfileScreen(){

const member={
    name:"Jasim R",
    userId:"4545",
    email:"jasim@gmail.com",
    phone:"+91 9744175614",
    dob:"12-05-2002",
    gender:"Male",
    plan:"Premium",
    joined:"15-06-2026",
    image:"https://res.cloudinary.com/vdbgtmdn/image/upload/v1/media/members/image1_awbei9"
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
source={{uri:member.image}}
style={styles.image}
/>

<Text style={styles.name}>
{member.name}
</Text>

<Text style={styles.id}>
User ID : {member.userId}
</Text>

</View>

<View style={styles.card}>

<Item title="Email" value={member.email}/>

<Item title="Phone" value={member.phone}/>

<Item title="Date of Birth" value={member.dob}/>

<Item title="Gender" value={member.gender}/>

<Item title="Membership" value={member.plan}/>

<Item title="Joined Date" value={member.joined}/>

</View>

<Pressable style={styles.button}>
<Text style={styles.buttonText}>
Edit Profile
</Text>
</Pressable>

<Pressable style={styles.button}>
<Text style={styles.buttonText}>
Membership Details
</Text>
</Pressable>

<Pressable
style={[styles.button,{backgroundColor:"#ff3b30"}]}
>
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
    paddingBottom: 80,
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
}

});