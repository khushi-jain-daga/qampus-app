import {Stack} from "expo-router";
import {RoleProvider} from "@/components/qampus-role";
export default function RootLayout(){return <RoleProvider><Stack screenOptions={{headerShown:false}}><Stack.Screen name="(tabs)"/><Stack.Screen name="chat"/><Stack.Screen name="services"/><Stack.Screen name="learning"/><Stack.Screen name="missions"/><Stack.Screen name="campus-tour" options={{headerShown:true,title:"Campus visual tour"}}/></Stack></RoleProvider>}
