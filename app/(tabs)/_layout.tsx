import {Tabs} from "expo-router";
import {Ionicons} from "@expo/vector-icons";
import {C} from "@/components/qampus-ui";
export default function TabLayout(){return <Tabs screenOptions={{headerShown:false,tabBarActiveTintColor:C.navy,tabBarInactiveTintColor:C.muted,tabBarStyle:{backgroundColor:C.white,borderTopColor:C.line},tabBarLabelStyle:{fontSize:11,fontWeight:"600"}}}>
<Tabs.Screen name="index" options={{title:"Home",tabBarIcon:({color})=><Ionicons name="home-outline" color={color} size={23}/>}}/>
<Tabs.Screen name="explore" options={{title:"Explore",tabBarIcon:({color})=><Ionicons name="compass-outline" color={color} size={23}/>}}/>
<Tabs.Screen name="ask" options={{title:"QAMPUS AI",tabBarIcon:({color})=><Ionicons name="sparkles-outline" color={color} size={23}/>}}/>
<Tabs.Screen name="planner" options={{title:"Planner",tabBarIcon:({color})=><Ionicons name="calendar-outline" color={color} size={23}/>}}/>
<Tabs.Screen name="profile" options={{title:"Profile",tabBarIcon:({color})=><Ionicons name="person-outline" color={color} size={23}/>}}/>
<Tabs.Screen name="hostels" options={{href:null}}/>
</Tabs>}
