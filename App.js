import React from "react";
import { useFonts } from "expo-font";
import Navigations from "./src/navigators";
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";

export default function App() {

  const [fontsLoaded] = useFonts({
    PoppinsRegular: require("./src/assets/fonts/Poppins-Regular.ttf"),
    PoppinsBlack: require("./src/assets/fonts/Poppins-Black.ttf"),
    PoppinsBold: require("./src/assets/fonts/Poppins-Bold.ttf"),
  });

  if (!fontsLoaded) {
    return null;
  }

  return( <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <Navigations />
    </SafeAreaProvider>);
}