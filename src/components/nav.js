import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import MemberDashboard from '../screens/member_dahsbord';
import MembershipScreen from '../screens/membership';
import WorkoutScreen from '../screens/workout';
import ProfileScreen from '../screens/profile';
import AttendanceScreen from '../screens/attendance';




const Tab = createBottomTabNavigator();

export default function BottomNavigation() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarStyle: {
          backgroundColor: "#111",
          height: 70,
          borderTopWidth: 0,
          paddingBottom: 8,
          paddingTop: 8,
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
      <Tab.Screen name="Attendance" component={AttendanceScreen} />
      <Tab.Screen name="Workout" component={WorkoutScreen} />
      <Tab.Screen name="Membership" component={MembershipScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}