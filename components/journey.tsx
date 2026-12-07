import React from "react";
import {View,Text} from "react-native";
import {useRouter} from "expo-router";
import {C,s,Card,Label,H2,Muted,Chip,Button} from "@/components/qampus-ui";
import {useGrowth} from "@/components/growth-provider";
import {journeyTracks,journeySteps} from "@/components/growth-engine";
import catalog from "@/constants/growth-catalog.json";
export default function Journey(){
 const router=useRouter(),{state,ready,update}=useGrowth();
 const track=journeyTracks.find(t=>t===state.journey?.track)||"Software",semester=Number.isInteger(state.journey?.semester)&&state.journey!.semester>=1&&state.journey!.semester<=8?state.journey!.semester:1;
 const steps=journeySteps(track);
 return <Card><Label>YOUR FOUR-YEAR PATH</Label><H2>Choose your direction</H2><Muted>Suggested personal learning plan, not an official JECRC curriculum. Progress comes from your recorded skill outcomes.</Muted><View style={s.wrap}>{journeyTracks.map(t=><Chip key={t} title={t} selected={track===t} onPress={()=>{if(ready)update(old=>({...old,journey:{track:t,semester}}))}}/>)}</View><Muted>Current semester</Muted><View style={s.wrap}>{steps.map(x=><Chip key={x.semester} title={String(x.semester)} selected={semester===x.semester} onPress={()=>{if(ready)update(old=>({...old,journey:{track,semester:x.semester}}))}}/>)}</View>{steps.map(x=>{const sk=catalog.skills.find(y=>y.id===x.skill);const done=sk?sk.steps.filter((_,i)=>state.activities.some(a=>a.id==="skill:"+sk.id+":"+i)).length:0;return <View key={x.semester} style={{borderWidth:1,borderColor:x.semester===semester?C.gold:C.line,borderRadius:14,padding:12,gap:7,backgroundColor:C.bg}}><Label>SEMESTER {x.semester}{x.semester===semester?" · CURRENT":""}</Label><Text style={s.body}>{x.goal}</Text><Muted>{sk?.title} · {done}/{sk?.steps.length||0} skill outcomes recorded</Muted><Button title="Explore learning path" secondary onPress={()=>router.push({pathname:"/(tabs)/growth",params:{section:"Skills",skill:x.skill}})}/></View>})}</Card>
}
