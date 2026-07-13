import { View, Text, StyleSheet, Image, StatusBar } from 'react-native'
import React, { useEffect } from 'react'
import Logo from "../assets/images/logo.png"




export default function SplashScreen({navigation}) {
    useEffect(()=>{
        setTimeout(()=>{
            navigation.navigate('Login');
        },3000);
    },[]);
  return (
    <View style={styles.contener}>
        <StatusBar barStyle="light-content" backgroundColor="#ff6600" translucent/>
              <Image source={Logo}
              resizeMode='contain'
              style={styles.image}/>
              <Text style={styles.text}>Build Strength, Boost Confidence, Live Better.</Text>

    </View>
  )}
const styles= StyleSheet.create(
    {
        contener:{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor:"#060606",
            
        },
        image:{
            width: 180,
            height: 180

        },
        text:{
            fontSize: 10,
            color: "#ffffff",
            fontFamily:"PoppinsRegular"
            

        }
    }
)