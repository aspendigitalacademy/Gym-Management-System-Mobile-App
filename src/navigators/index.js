import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "../screens/loging";
import SplashScreen from "../screens/SplashScreen";
import Register from "../screens/register";
import BottomNavigation from "../components/nav";
import AdminMembers from "../screens/admin_dahsbord";
import AdminMemberDetails from "../screens/admin_member_detal";
import AdminMemberAttendance from "../screens/daywaise";
import EditMembers from "../screens/editpage";
import Trainerdash from "../screens/trainer_dahsbord";
import TrainerMemberDetails from "../screens/trainer_member_dash";
import CreateWorkoutScreen from "../screens/createworkout";
import WorkoutView from "../screens/workout_view";
import AssignActivityScreen from "../screens/assign_workout";
import ForgotPassword from "../screens/forgot_password";
import VerifyOtp from "../screens/Verify_Otp";
import ResetPassword from "../screens/ResetPassword";



const Stack =createNativeStackNavigator();

const Navigations = ()=>{
return(
    <NavigationContainer>
         <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="splash" component={SplashScreen} />
            <Stack.Screen name="register" component={Register} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="membertab" component={BottomNavigation} />
            <Stack.Screen name="admin" component={AdminMembers} />
            <Stack.Screen name="Edit" component={EditMembers} />
            <Stack.Screen name="trainer" component={Trainerdash} />
            <Stack.Screen name="TrainerMemberDetails" component={TrainerMemberDetails} />
            <Stack.Screen name="addworkout" component={CreateWorkoutScreen} />
            <Stack.Screen name="workoutview" component={WorkoutView} />
            <Stack.Screen name="assign" component={AssignActivityScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
            <Stack.Screen name="ResetPassword" component={ResetPassword} />
            <Stack.Screen
    name="VerifyOtp"
    component={VerifyOtp}
  />

            <Stack.Screen
  name="AdminMemberDetails"
  component={AdminMemberDetails}
/>
<Stack.Screen name="AdminMemberAttendance" component={AdminMemberAttendance} />

            
         </Stack.Navigator>
    </NavigationContainer>

)
}

export default Navigations