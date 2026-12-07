import {Tabs} from "expo-router";
import {Ionicons} from "@expo/vector-icons";
import {useWindowDimensions} from "react-native";
export default function TabLayout(){const {width}=useWindowDimensions();const wide=width>=1060;return <Tabs screenOptions={{headerShown:false,tabBarPosition:wide?"left":"bottom",tabBarActiveTintColor:"#E6BF68",tabBarInactiveTintColor:"#A7A8AE",tabBarActiveBackgroundColor:"#29251E",tabBarStyle:wide?{width:194,backgroundColor:"#141517",borderRightColor:"#32353A",paddingTop:20}:{backgroundColor:"#141517",borderTopColor:"#32353A"},tabBarLabelStyle:{fontSize:12,fontWeight:"700"}}}>
<Tabs.Screen name="index" options={{title:"Home",tabBarIcon:({color})=><Ionicons name="home-outline" color={color} size={23}/>}}/>
<Tabs.Screen name="explore" options={{title:"Explore",tabBarIcon:({color})=><Ionicons name="compass-outline" color={color} size={23}/>}}/>
<Tabs.Screen name="academic" options={{href:null}}/>
<Tabs.Screen name="study" options={{title:"Learn",tabBarIcon:({color})=><Ionicons name="book-outline" color={color} size={23}/>}}/>
<Tabs.Screen name="ask" options={{href:null}}/>
<Tabs.Screen name="discover" options={{title:"Discover",tabBarIcon:({color})=><Ionicons name="calendar-outline" color={color} size={23}/>}}/>
<Tabs.Screen name="growth" options={{title:"Growth",tabBarIcon:({color})=><Ionicons name="trending-up-outline" color={color} size={23}/>}}/>

<Tabs.Screen name="planner" options={{href:null}}/>
<Tabs.Screen name="profile" options={{href:null}}/>
<Tabs.Screen name="hostels" options={{href:null}}/>
</Tabs>}
