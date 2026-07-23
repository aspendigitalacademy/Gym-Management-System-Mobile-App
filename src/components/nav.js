import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import MemberDashboard from '../screens/member_dahsbord';
import MembershipScreen from '../screens/membership';
import WorkoutScreen from '../screens/workout';
import ProfileScreen from '../screens/profile';
import AttendanceScreen from '../screens/attendance';
import { checkMembership } from '../hooks/membership_protactor';



const Tab = createBottomTabNavigator();

export default function BottomNavigation() {
const insets = useSafeAreaInsets();



  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarStyle: {
          backgroundColor: "#111",
          height: 65 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 8),
          borderTopWidth: 0,
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
        },tabBarLabelStyle: {
          fontSize: 12,
          marginBottom: 2,
        },


        tabBarActiveTintColor: "#ff6600",
        tabBarInactiveTintColor: "#777",

        tabBarIcon: ({ color, size }) => {
          let iconName;

          if (route.name === "Home")
            iconName = "home";

          else if (route.name === "Attendance")
            iconName = "calendar";

          else if (route.name === "Workout")
            iconName = "barbell";

          else if (route.name === "Membership")
            iconName = "card";

          else if (route.name === "Profile")
            iconName = "person";

          return (
            <Ionicons
              name={iconName}
              size={24}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen name="Home" component={MemberDashboard} />
      <Tab.Screen
  name="Attendance"
  component={AttendanceScreen}
  listeners={({ navigation }) => ({
    tabPress: (e) => {
      e.preventDefault();
      checkMembership(navigation, "Attendance");
    },
  })}
/>
  <Tab.Screen
  name="Workout"
  component={WorkoutScreen}
  listeners={({ navigation }) => ({
    tabPress: (e) => {
      e.preventDefault();
      checkMembership(navigation, "Workout");
    },
  })}
/>
      <Tab.Screen name="Membership" component={MembershipScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}