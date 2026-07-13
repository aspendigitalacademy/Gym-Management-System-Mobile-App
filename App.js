import React from "react";
import { useFonts } from "expo-font";
import Navigations from "./src/navigators";

export default function App() {

  const [fontsLoaded] = useFonts({
    PoppinsRegular: require("./src/assets/fonts/Poppins-Regular.ttf"),
    PoppinsBlack: require("./src/assets/fonts/Poppins-Black.ttf"),
    PoppinsBold: require("./src/assets/fonts/Poppins-Bold.ttf"),
  });

  if (!fontsLoaded) {
    return null;
  }

  return <Navigations />;
}