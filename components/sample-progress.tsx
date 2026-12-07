import React from "react";
import {View,Text} from "react-native";
import {useRouter} from "expo-router";
import {useGrowth} from "@/components/growth-provider";
import {freshVivaDemo} from "@/components/growth-engine";
import {C,s,Card,H2,Label,Muted,Button} from "@/components/qampus-ui";
export default function SampleProgress(){
 const router=useRouter(),{state}=useGrowth();
 if(!state.showSampleProgress)return null;
 const d=state.vivaDemo||freshVivaDemo;
 return <Card><Label>ILLUSTRATIVE STUDENT RECORD · LOCAL SAMPLE</Label><H2>Khushi Jain Daga</H2><Muted>B.Tech CSE · Semester VII</Muted><View style={{flexDirection:"row",gap:8}}>{[{n:d.solved.length+"/6",l:"Practice solved"},{n:d.tasks.length+"/3",l:"Tasks completed"},{n:String(d.solved.length*15+(d.projectStatus==="reviewed"?50:0)),l:"Learning XP"}].map(x=><View key={x.l} style={{flex:1,minWidth:0,backgroundColor:C.bg,padding:10,borderRadius:10}}><Text style={{color:C.gold,fontSize:21,fontWeight:"800"}}>{x.n}</Text><Muted>{x.l}</Muted></View>)}</View><Text style={s.body}>Project: {d.projectStatus==="reviewed"?"Reviewed":d.projectStatus==="pending"?"Awaiting review":"Draft"}</Text>{!!d.feedback&&<Muted>Sample feedback: {d.feedback}</Muted>}<Button title="View sample learning record" secondary onPress={()=>router.push("/viva-demo")}/><Muted>Example data for this device only. Official records are not connected.</Muted></Card>
}
