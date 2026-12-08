import type React from "react";
import {useEffect,useState} from "react";
import {restoreBackendAddress} from "@/constants/api";
import {Stack,useRouter,usePathname} from "expo-router";
import {StatusBar} from "expo-status-bar";
import {useFonts} from "expo-font";
import {Ionicons} from "@expo/vector-icons";
import {ActivityIndicator,ImageBackground,Modal,Pressable,ScrollView,StyleSheet,Text,View,useWindowDimensions} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {LinearGradient} from "expo-linear-gradient";
import QampusBrand from "@/components/qampus-brand";
import {GrowthProvider} from "@/components/growth-provider";
import {RoleProvider,useRole,type Role} from "@/components/qampus-role";
export default function RootLayout(){const [loaded,error]=useFonts(Ionicons.font);const [backendReady,setBackendReady]=useState(false);useEffect(()=>{restoreBackendAddress().finally(()=>setBackendReady(true))},[]);if((!loaded&&!error)||!backendReady)return <View style={{flex:1,backgroundColor:"#101113",alignItems:"center",justifyContent:"center"}}><ActivityIndicator color="#FF818B"/></View>;return <RoleProvider><GrowthProvider><WorkspaceNavigator/><WelcomeGate/></GrowthProvider></RoleProvider>}

function WorkspaceNavigator(){const {role}=useRole();return <><StatusBar style="light"/><Stack screenOptions={{headerShown:false}}><Stack.Screen name="(tabs)"/><Stack.Screen name="chat"/><Stack.Screen name="campus-search"/><Stack.Screen name="research-evaluation"/><Stack.Screen name="engineering-lab"/><Stack.Screen name="services"/><Stack.Screen name="learning"/><Stack.Screen name="university"/><Stack.Screen name="campus-story"/><Stack.Screen name="viva-demo"/><Stack.Protected guard={role==="Student"}><Stack.Screen name="code-arena"/><Stack.Screen name="missions"/></Stack.Protected><Stack.Screen name="course-library"/><Stack.Screen name="campus-directory" options={{headerShown:true,title:"Campus directory",headerStyle:{backgroundColor:"#101113"},headerTintColor:"#FF818B"}}/><Stack.Screen name="campus-tour" options={{headerShown:true,title:"Campus visual tour",headerStyle:{backgroundColor:"#101113"},headerTintColor:"#FF818B"}}/></Stack></>}

const GOLD="#FF818B";
const choices:{role:Role;name:string;subtitle:string;icon:React.ComponentProps<typeof Ionicons>["name"]}[]=[
 {role:"Student",name:"I am a Student",subtitle:"Academics, learning, skills & campus life",icon:"school-outline"},
 {role:"Parent",name:"I am a Parent",subtitle:"Admissions, fees, hostels & linked progress",icon:"people-outline"},
 {role:"Faculty",name:"I am a Teacher",subtitle:"Classrooms, resources & student mentoring",icon:"person-circle-outline"},
];
function WelcomeGate(){
 const {chosen,setRole}=useRole();
 const router=useRouter(),pathname=usePathname();
 const {width,height}=useWindowDimensions();
 const wide=width>=850;
 function enter(role:Role){setRole(role);if(pathname!=="/")router.replace("/")}
 return <Modal visible={!chosen} animationType="fade" presentationStyle="fullScreen" onRequestClose={()=>{}}>
 <SafeAreaView style={intro.screen}><ScrollView contentContainerStyle={intro.scroll} bounces={false}>
 <View style={[intro.shell,wide&&intro.wide]}>
 <ImageBackground source={require("@/assets/images/Drone-Image-JU.jpg")} resizeMode="cover" style={[intro.image,wide?{flex:1,minHeight:520}:{height:Math.min(310,Math.max(210,height*.34))}]} imageStyle={{borderRadius:20}}>
 <LinearGradient colors={["rgba(0,0,0,.15)","rgba(0,0,0,.28)","#09090B"]} locations={[0,.38,1]} style={intro.hero}>
 <View style={intro.badge}><Text style={intro.badgeText}>JECRC · CAMPUS PROTOTYPE</Text></View>
 <View style={{gap:8}}><QampusBrand/><Text style={intro.tagline}>YOUR CAMPUS.{"\n"}YOUR FUTURE.</Text></View>
 </LinearGradient></ImageBackground>
 <View style={[intro.panel,wide&&{flex:1,paddingHorizontal:32,justifyContent:"center"}]}>
 <Text style={intro.eyebrow}>WELCOME TO QAMPUS</Text>
 <Text style={intro.title}>How would you like to explore?</Text>
 <Text style={intro.description}>Choose your role to enter your personalized university experience.</Text>
 <View style={{gap:10}}>{choices.map(p=><Pressable key={p.role} accessibilityRole="button" accessibilityLabel={p.name} onPress={()=>enter(p.role)} style={({pressed})=>[intro.choice,p.role==="Student"&&intro.primary,pressed&&{opacity:.75}]}><View style={[intro.icon,p.role==="Student"&&{backgroundColor:"#982830"}]}><Ionicons name={p.icon} color={p.role==="Student"?"#FFF":GOLD} size={25}/></View><View style={{flex:1,minWidth:0,gap:4}}><Text style={intro.choiceName}>{p.name}</Text><Text style={intro.choiceSub}>{p.subtitle}</Text></View><Ionicons name="chevron-forward" color={p.role==="Student"?"#FFF":GOLD} size={18}/></Pressable>)}</View>
 <Text style={intro.note}>Role selection personalizes the experience. Protected student records require separate sign-in.</Text>
 <View style={intro.credit}><Text style={intro.note}>DESIGNED & DEVELOPED BY</Text><Text style={{color:GOLD,fontSize:14,fontWeight:"700"}}>Khushi Jain Daga</Text></View>
 </View></View></ScrollView></SafeAreaView></Modal>
}
const intro=StyleSheet.create({
 screen:{flex:1,backgroundColor:"#0A0A0A"},
 scroll:{flexGrow:1,justifyContent:"center",padding:16},
 shell:{width:"100%",maxWidth:1100,alignSelf:"center",gap:22},
 wide:{flexDirection:"row",alignItems:"stretch",backgroundColor:"#131313",borderWidth:1,borderColor:"#34343B",borderRadius:24,padding:14},
 image:{borderRadius:20,overflow:"hidden",backgroundColor:"#201619"},
 hero:{flex:1,padding:22,justifyContent:"space-between"},
 badge:{alignSelf:"flex-start",backgroundColor:GOLD,borderRadius:5,paddingHorizontal:9,paddingVertical:6},
 badgeText:{color:"#171109",fontWeight:"900",fontSize:10,letterSpacing:.8},
 tagline:{color:"#FFF",fontSize:25,lineHeight:29,fontWeight:"800",letterSpacing:.8},
 sub:{color:GOLD,fontSize:13,fontWeight:"700"},
 panel:{gap:12,paddingHorizontal:4,paddingBottom:6},
 eyebrow:{color:GOLD,fontSize:11,fontWeight:"800",letterSpacing:1.4},
 title:{color:"#FFF",fontSize:25,lineHeight:31,fontWeight:"800"},
 description:{color:"#BDBDBD",fontSize:14,lineHeight:21,marginBottom:3},
 choice:{flexDirection:"row",alignItems:"center",gap:12,backgroundColor:"#181818",borderRadius:14,borderColor:"#34343B",borderWidth:1,padding:12,minHeight:76},
 primary:{backgroundColor:"#70131D",borderColor:"#A84E52"},
 icon:{width:44,height:44,borderRadius:12,backgroundColor:"#3D1D24",alignItems:"center",justifyContent:"center"},
 choiceName:{color:"#FFF",fontSize:16,fontWeight:"800"},
 choiceSub:{color:"#D6CCCC",fontSize:12,lineHeight:17},
 note:{color:"#B0B0B0",fontSize:11,lineHeight:16},
 credit:{alignItems:"center",gap:3,paddingTop:6},
});
