import React,{useEffect,useState} from "react";
import {ScrollView,View,Text,Pressable,StyleSheet} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {Ionicons} from "@expo/vector-icons";
import {useRouter} from "expo-router";
import {C,s,Card,Muted,H2,Label,Chip,request,type IconName} from "@/components/qampus-ui";
import {useRole,type Role} from "@/components/qampus-role";
type Tile={title:string;detail:string;icon:IconName;mode:string};
const tiles:Tile[]=[
{title:"Learn & Quest",detail:"DSA, resources, progress & mentor review",icon:"trophy-outline",mode:"learning"},
{title:"Academic",detail:"Fees, policies & subjects",icon:"school-outline",mode:"knowledge"},
{title:"Living",detail:"Compare accommodation",icon:"home-outline",mode:"housing"},
{title:"Assist",detail:"Find university support",icon:"headset-outline",mode:"assist"},
{title:"Career",detail:"Skills & opportunities",icon:"briefcase-outline",mode:"career"},
{title:"Explore",detail:"Places & campus resources",icon:"compass-outline",mode:"explore"},
{title:"Documents",detail:"Notice and report tools",icon:"document-text-outline",mode:"documents"},
{title:"Connect",detail:"Local collaboration demo",icon:"people-outline",mode:"connect"},
{title:"Spaces",detail:"Static classroom timetable",icon:"business-outline",mode:"rooms"}];
const roleOrder:Record<Role,string[]>={Student:["learning","knowledge","housing","assist","career","explore","documents","connect","rooms"],Parent:["learning","housing","knowledge","assist","career","explore","documents","connect","rooms"],Faculty:["learning","documents","knowledge","rooms","career","assist","connect","explore","housing"]};
export default function Dashboard(){
 const router=useRouter();const {role,setRole}=useRole();const [inventory,setInventory]=useState<Record<string,number>|null>(null);
 useEffect(()=>{const c=new AbortController();request<{counts:Record<string,number>}>("/api/knowledge/inventory",undefined,c.signal).then(x=>setInventory(x.counts)).catch(()=>{});return()=>c.abort()},[]);
 function go(mode:string){if(mode==="learning")router.push("/learning");else if(mode==="explore")router.push("/(tabs)/explore");else router.push({pathname:"/services",params:{mode}})}
 const ordered=[...tiles].sort((a,b)=>{const order=roleOrder[role];const ai=order.indexOf(a.mode),bi=order.indexOf(b.mode);return (ai<0?99:ai)-(bi<0?99:bi)});
 return <SafeAreaView style={s.screen} edges={["top"]}><ScrollView contentContainerStyle={{paddingBottom:30}}>
 <View style={styles.hero}><View style={s.row}><View style={{flex:1}}><Text style={styles.brand}>QAMPUS.</Text><Text style={styles.kicker}>INSTITUTIONAL INTELLIGENCE</Text></View><Pressable accessibilityLabel="Profile and preferences" onPress={()=>router.push("/(tabs)/profile")} style={styles.avatar}><Ionicons name="person-outline" color={C.white} size={22}/></Pressable></View>
 <View style={{gap:6,marginTop:18}}><Text style={styles.kicker}>JECRC UNIVERSITY · {role.toUpperCase()} SPACE</Text><Text style={styles.headline}>{role==="Parent"?"Make informed university decisions.":role==="Faculty"?"Teach, discover and collaborate.":"Make the most of campus."}</Text><Text style={styles.sub}>One place to discover, decide and get things done.</Text></View>
 <Pressable accessibilityRole="button" onPress={()=>router.push("/chat")} style={styles.ask}><Ionicons name="sparkles" size={24} color={C.gold}/><Text style={{flex:1,color:C.ink,fontWeight:"700",fontSize:15}}>Ask QAMPUS anything...</Text><Ionicons name="arrow-forward-outline" size={21} color={C.ink}/></Pressable></View>
 <View style={s.content}><View style={s.wrap}>{(["Student","Parent","Faculty"] as Role[]).map(r=><Chip key={r} title={r} selected={role===r} onPress={()=>setRole(r)}/>)}</View><Card style={{backgroundColor:"#E9F3F1",borderColor:"#D2E5DF"}}><Label>KNOWLEDGE ENGINE</Label><Text style={{fontSize:24,fontWeight:"800",color:C.navy}}>{inventory?Object.values(inventory).reduce((a,b)=>a+b,0).toLocaleString()+" structured entries":"Source-linked university information"}</Text><Muted>{inventory?inventory.sources+" source references · independent curated snapshots":"Connect to the backend to see the current inventory."}</Muted></Card>
 <H2>Explore your workspace</H2><View style={styles.grid}>{ordered.map(t=><Pressable key={t.mode} accessibilityRole="button" onPress={()=>go(t.mode)} style={({pressed})=>[styles.tile,pressed&&{opacity:.75}]}><View style={styles.icon}><Ionicons name={t.icon} size={24} color={C.navy}/></View><Text style={styles.tileTitle}>{t.title}</Text><Muted>{t.detail}</Muted><Ionicons name="chevron-forward" size={15} color={C.muted} style={{alignSelf:"flex-end"}}/></Pressable>)}</View>
 <H2>Make progress today</H2><Pressable onPress={()=>router.push("/(tabs)/planner")} accessibilityRole="button"><Card><View style={s.row}><Ionicons name="calendar-outline" size={27} color={C.gold}/><View style={{flex:1}}><H2>My planner</H2><Muted>Personal tasks and deadlines</Muted></View><Ionicons name="chevron-forward" size={18} color={C.muted}/></View></Card></Pressable><Pressable accessibilityRole="button" onPress={()=>go("assist")}><Card><View style={s.row}><Ionicons name="shield-checkmark-outline" size={26} color={C.green}/><View style={{flex:1}}><H2>Safety & support</H2><Muted>Emergency resources and service directory</Muted></View></View></Card></Pressable><Muted>Independent research prototype. Persona is a display preference, not university identity or access permission.</Muted></View></ScrollView></SafeAreaView>
}
const styles=StyleSheet.create({hero:{backgroundColor:C.navy,padding:22,paddingBottom:26,gap:14,borderBottomLeftRadius:28,borderBottomRightRadius:28},brand:{color:"#F7DFA6",fontSize:27,fontWeight:"900",letterSpacing:1},kicker:{fontSize:10,fontWeight:"800",letterSpacing:1.2,color:"#C9D7E7"},avatar:{backgroundColor:C.navy2,width:44,height:44,borderRadius:22,alignItems:"center",justifyContent:"center"},headline:{color:C.white,fontSize:32,lineHeight:38,fontWeight:"800",letterSpacing:-1},sub:{color:"#D3DEEB",fontSize:14,lineHeight:20},ask:{backgroundColor:C.white,borderRadius:15,padding:15,flexDirection:"row",alignItems:"center",gap:10},grid:{flexDirection:"row",flexWrap:"wrap",gap:12},tile:{flexBasis:"46%",flexGrow:1,minWidth:135,backgroundColor:C.white,borderWidth:1,borderColor:C.line,borderRadius:17,padding:15,gap:7},icon:{width:44,height:44,backgroundColor:C.goldLight,borderRadius:13,alignItems:"center",justifyContent:"center"},tileTitle:{color:C.ink,fontSize:17,fontWeight:"800"}});
