import {Stack} from "expo-router";
import {StatusBar} from "expo-status-bar";
import {useFonts} from "expo-font";
import {Ionicons} from "@expo/vector-icons";
import {ActivityIndicator,View} from "react-native";
import {GrowthProvider} from "@/components/growth-provider";
import {RoleProvider} from "@/components/qampus-role";
export default function RootLayout(){const [loaded,error]=useFonts(Ionicons.font);if(!loaded&&!error)return <View style={{flex:1,backgroundColor:"#101113",alignItems:"center",justifyContent:"center"}}><ActivityIndicator color="#E6BF68"/></View>;return <RoleProvider><GrowthProvider><StatusBar style="light"/><Stack screenOptions={{headerShown:false}}><Stack.Screen name="(tabs)"/><Stack.Screen name="chat"/><Stack.Screen name="services"/><Stack.Screen name="learning"/><Stack.Screen name="code-arena"/><Stack.Screen name="course-library"/><Stack.Screen name="missions"/><Stack.Screen name="campus-directory" options={{headerShown:true,title:"Campus directory",headerStyle:{backgroundColor:"#101113"},headerTintColor:"#E6BF68"}}/><Stack.Screen name="campus-tour" options={{headerShown:true,title:"Campus visual tour",headerStyle:{backgroundColor:"#101113"},headerTintColor:"#E6BF68"}}/></Stack></GrowthProvider></RoleProvider>}
