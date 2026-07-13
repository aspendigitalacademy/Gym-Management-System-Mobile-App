import { Dimensions } from "react-native";

const {height, width} = Dimensions.get('window')

const setHeight= (h) =>(height/100) * h
const setWidth= (W) =>(width/100) * W

export default {setHeight, setWidth }