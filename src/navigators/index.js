import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "../screens/loging";
import SplashScreen from "../screens/SplashScreen";
import Register from "../screens/register";
import BottomNavigation from "../components/nav";


const Stack =createNativeStackNavigator();

const Navigations = ()=>{
return(
    <NavigationContainer>
         <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="splash" component={SplashScreen} />
            <Stack.Screen name="register" component={Register} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="membertab" component={BottomNavigation} />

            
         </Stack.Navigator>
    </NavigationContainer>

)
}

export default Navigations