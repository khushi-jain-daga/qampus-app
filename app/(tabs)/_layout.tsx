import {Tabs} from "expo-router";
import {Ionicons} from "@expo/vector-icons";
import {useWindowDimensions} from "react-native";
import {useRole} from "@/components/qampus-role";
export default function TabLayout(){
 const {role}=useRole(),{width}=useWindowDimensions();
 const student=role==="Student",parent=role==="Parent",wide=width>=1060;
 return <Tabs initialRouteName="index" screenOptions={{headerShown:false,tabBarPosition:wide?"left":"bottom",tabBarActiveTintColor:"#FF818B",tabBarInactiveTintColor:"#BDBDC3",tabBarActiveBackgroundColor:"#3D1D24",tabBarStyle:wide?{width:194,backgroundColor:"#131316",borderRightColor:"#34343B",paddingTop:20}:{backgroundColor:"#131316",borderTopColor:"#34343B"},tabBarLabelStyle:{fontSize:12,fontWeight:"700"}}}>
 <Tabs.Screen name="index" options={{title:"Home",tabBarIcon:({color})=><Ionicons name="home-outline" color={color} size={23}/>}}/>
 <Tabs.Screen name="academic" options={{title:parent?"Family":student?"Academics":"Teaching",href:undefined,tabBarIcon:({color})=><Ionicons name={parent?"people-outline":"school-outline"} color={color} size={23}/>}}/>
 <Tabs.Screen name="explore" options={{title:"Explore",href:student?null:undefined,tabBarIcon:({color})=><Ionicons name="compass-outline" color={color} size={23}/>}}/>
 <Tabs.Protected guard={student}>
 <Tabs.Screen name="study" options={{title:"Learn",tabBarIcon:({color})=><Ionicons name="book-outline" color={color} size={23}/>}}/>
 <Tabs.Screen name="discover" options={{title:"Campus",tabBarIcon:({color})=><Ionicons name="calendar-outline" color={color} size={23}/>}}/>
 <Tabs.Screen name="growth" options={{title:"Growth",tabBarIcon:({color})=><Ionicons name="trending-up-outline" color={color} size={23}/>}}/>
 <Tabs.Screen name="planner" options={{href:null}}/>
 </Tabs.Protected>
 <Tabs.Screen name="hostels" options={{title:"Hostels",href:parent?undefined:null,tabBarIcon:({color})=><Ionicons name="bed-outline" color={color} size={23}/>}}/>
 <Tabs.Screen name="profile" options={{title:"Profile",href:student?null:undefined,tabBarIcon:({color})=><Ionicons name="person-circle-outline" color={color} size={23}/>}}/>
 <Tabs.Screen name="ask" options={{href:null}}/>
 </Tabs>
}
