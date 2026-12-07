import React,{useCallback,useState} from "react";
import {View,Text,Pressable} from "react-native";
import {Ionicons} from "@expo/vector-icons";
import {useRouter,useFocusEffect} from "expo-router";
import {LinearGradient} from "expo-linear-gradient";
import {C,s,Muted,Label,H2,Button} from "@/components/qampus-ui";
import {useGrowth} from "@/components/growth-provider";
import {localDay,totals} from "@/components/growth-engine";
import {readTasks,type Task} from "@/app/(tabs)/planner";
import catalog from "@/constants/growth-catalog.json";
import {ERP_URL} from "@/constants/study-resources";
import {openExternal} from "@/components/qampus-ui";
export default function UniversityDay(){
 const router=useRouter(),{state}=useGrowth(),[tasks,setTasks]=useState<Task[]>([]),[loaded,setLoaded]=useState(false);
 useFocusEffect(useCallback(()=>{let active=true;readTasks().then(rows=>{if(active){setTasks(rows);setLoaded(true)}}).catch(()=>{if(active)setLoaded(false)});return()=>{active=false}},[]));
 const day=localDay(),open=tasks.filter(t=>!t.done),due=open.filter(t=>t.due&&t.due<=day).sort((a,b)=>a.due.localeCompare(b.due));
 const saved=catalog.events.filter(e=>state.saved.includes(e.id)&&e.state!=="historical");
 const recommended=catalog.skills.filter(sk=>!sk.steps.every((_,i)=>state.activities.some(a=>a.id==="skill:"+sk.id+":"+i))).sort((a,b)=>b.tags.filter(t=>state.interests.includes(t)).length-a.tags.filter(t=>state.interests.includes(t)).length)[0];
 const progress=totals(state);
 return <LinearGradient colors={["#1C332D","#171C1B"]} style={{borderRadius:20,padding:16,gap:12,borderWidth:1,borderColor:"#426A58"}}>
 <Label>PERSONAL AGENDA · {day}</Label><H2>My academic agenda</H2>
 <View style={{flexDirection:"row",gap:8}}>{[{n:loaded?String(due.length):"—",l:"Due / overdue",i:"calendar-outline" as const,action:()=>router.push("/(tabs)/planner")},{n:String(saved.length),l:"Saved resources",i:"bookmark-outline" as const,action:()=>router.push({pathname:"/(tabs)/discover",params:{filter:"Saved"}})},{n:String(progress.daily),l:"Milestones today",i:"trophy-outline" as const,action:()=>router.push("/(tabs)/growth")}].map(m=><Pressable key={m.l} accessibilityRole="button" onPress={m.action} style={{flex:1,minWidth:0,backgroundColor:"#111D18",borderRadius:12,padding:10,gap:5}}><Ionicons name={m.i} color="#8AD2B0" size={21}/><Text style={{color:C.ink,fontSize:23,fontWeight:"800"}}>{m.n}</Text><Muted>{m.l}</Muted></Pressable>)}</View>
 {due.slice(0,2).map(t=><View key={t.id} style={s.row}><Ionicons name="time-outline" color="#8AD2B0" size={20}/><View style={{flex:1}}><Text style={s.body}>{t.title}</Text><Muted>{t.due<day?"Overdue":"Due today"} · {t.due}</Muted></View></View>)}
 {recommended&&<Pressable accessibilityRole="button" onPress={()=>router.push({pathname:"/(tabs)/growth",params:{section:"Skills",skill:recommended.id}})} style={[s.card,{padding:12}]}><Label>YOUR NEXT LEARNING STEP</Label><Text style={s.body}>{recommended.title}</Text><Muted>Based on your interests and unfinished milestones.</Muted></Pressable>}
 <Button title="Open official timetable" secondary icon="calendar-outline" onPress={()=>openExternal(ERP_URL)}/>
 <Muted>Personal planner and local progress only. Actual class schedule is available through the official ERP.</Muted></LinearGradient>
}
