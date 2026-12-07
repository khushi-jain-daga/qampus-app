import React,{useState} from "react";
import {ScrollView,Text,TextInput,View,Pressable} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {useRouter} from "expo-router";
import {Ionicons} from "@expo/vector-icons";
import {C,s,Card,H2,Muted,Label,Button,Chip,PageTitle,openExternal,type IconName} from "@/components/qampus-ui";
import {useRole} from "@/components/qampus-role";
import {LinearGradient} from "expo-linear-gradient";
import {exampleCourses,resources,ERP_URL} from "@/constants/study-resources";
function StudentAcademic(){const router=useRouter();const [tab,setTab]=useState("Overview"),[held,setHeld]=useState(""),[present,setPresent]=useState(""),[remaining,setRemaining]=useState("");const h=Number(held),p=Number(present),r=Number(remaining);const valid=[held,present,remaining].every(x=>/^\d{1,4}$/.test(x))&&h>0&&p<=h;const required=Math.max(0,Math.ceil(.75*(h+r))-p);const links:{title:string;icon:IconName;action:()=>void}[]=[{title:"Timetable",icon:"calendar-outline",action:()=>openExternal(ERP_URL)},{title:"Results",icon:"stats-chart-outline",action:()=>openExternal(ERP_URL)},{title:"Fee records",icon:"wallet-outline",action:()=>openExternal(ERP_URL)},{title:"Examinations",icon:"clipboard-outline",action:()=>openExternal(ERP_URL)},{title:"Assignments",icon:"document-text-outline",action:()=>openExternal(ERP_URL)},{title:"Mentor",icon:"people-outline",action:()=>router.push("/learning")}];return <SafeAreaView style={s.screen} edges={["top"]}><ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled"><PageTitle title="Academic hub" subtitle="Your studies, university services and academic planning."/><Card style={{borderColor:"#8F713A"}}><Label>YOUR ACADEMIC SPACE</Label><H2>University records & learning</H2><Muted>Official attendance, results and fees remain in JECRC ERP. QAMPUS does not retrieve private records.</Muted><Button title="Open official ERP" icon="open-outline" onPress={()=>openExternal(ERP_URL)}/></Card><View style={s.wrap}>{["Overview","Subjects","Attendance"].map(t=><Chip key={t} title={t} selected={tab===t} onPress={()=>setTab(t)}/>)}</View>{tab==="Overview"&&<><H2>Academic essentials</H2>{[0,2,4].map(i=><View key={i} style={{flexDirection:"row",gap:10}}>{links.slice(i,i+2).map(a=><Pressable key={a.title} onPress={a.action} accessibilityRole="button" style={[s.card,{flex:1,minWidth:0}]}><Ionicons name={a.icon} color={C.gold} size={24}/><H2>{a.title}</H2><Muted>{a.title==="Mentor"?"Linked practice review":"Official ERP"}</Muted></Pressable>)}</View>)}<Button title="Browse available official course outlines" secondary onPress={()=>router.push("/course-library")}/><Button title="Study syllabus & free lectures" onPress={()=>router.push("/(tabs)/study")}/><Button title="Personal planner" secondary onPress={()=>router.push("/(tabs)/planner")}/><Button title="Compare published programme fees" secondary onPress={()=>router.push({pathname:"/services",params:{mode:"knowledge"}})}/></>}{tab==="Subjects"&&<><Card><Label>EXAMPLE COURSE LIST</Label><H2>CSE · Semester VII</H2><Muted>Course titles from the supplied ERP reference. Not a complete or universally applicable scheme; no private enrollment records.</Muted></Card>{exampleCourses.map(c=><Card key={c.code}><Label>{c.code} · {c.type.toUpperCase()}</Label><H2>{c.title}</H2>{resources.filter(v=>v.id===c.resource).map(v=><Button key={v.id} title={"Study: "+v.title} secondary onPress={()=>openExternal(v.url)}/>)}<Muted>{c.resource?"Supplementary resource, not verified unit-by-unit coverage.":"Use the official course workspace for materials."}</Muted></Card>)}</>}{tab==="Attendance"&&<Card><H2>Attendance what-if calculator</H2><Muted>Enter counts for a single subject. Uses an illustrative 75% threshold; verify applicable university rules. This is not an official eligibility decision.</Muted>{[{title:"Classes conducted",value:held,set:setHeld},{title:"Classes attended",value:present,set:setPresent},{title:"Expected remaining classes",value:remaining,set:setRemaining}].map(f=><View key={f.title} style={{gap:5}}><Muted>{f.title}</Muted><TextInput style={s.input} placeholderTextColor={C.muted} keyboardType="numeric" value={f.value} onChangeText={f.set} maxLength={4} placeholder="0"/></View>)}{valid?<><H2>{(100*p/h).toFixed(1)}% current attendance</H2><Text style={[s.body,{color:required>r?C.red:C.green}]}>{required>r?"Target cannot be reached with the stated remaining classes.":required+" of "+r+" remaining classes needed to reach 75%."}</Text><Muted>{required<=r?"Estimated safe absences: "+(r-required):"Consult your academic advisor."} Assumes all scheduled classes take place.</Muted></>:<Muted>Enter valid whole numbers, attended ≤ conducted, and conducted greater than zero.</Muted>}</Card>}</ScrollView></SafeAreaView>}

export default function Academic(){const {role}=useRole();return role==="Student"?<StudentAcademic/>:<StakeholderAcademic key={role} parent={role==="Parent"}/>}
function StakeholderAcademic({parent}:{parent:boolean}){
 const router=useRouter();
 const service=(mode:string)=>router.push({pathname:"/services",params:{mode}});
 const items:{title:string;description:string;icon:IconName;action:()=>void}[]=parent?[
 {title:"Admissions & programmes",description:"Explore official admissions information",icon:"school-outline",action:()=>openExternal("https://jecrcuniversity.edu.in/")},
 {title:"Fees & budget",description:"Published fees and programme cost estimator",icon:"wallet-outline",action:()=>service("knowledge")},
 {title:"Hostel comparison",description:"Compare accommodation and published costs",icon:"bed-outline",action:()=>router.push("/(tabs)/hostels")},
 {title:"Scholarships & policies",description:"Search source-linked university information",icon:"ribbon-outline",action:()=>service("knowledge")},
 {title:"Official student records",description:"Open ERP; authorized account required",icon:"document-text-outline",action:()=>openExternal(ERP_URL)},
 {title:"University help",description:"Contacts and support procedures",icon:"headset-outline",action:()=>service("assist")}
 ]:[
 {title:"Classroom intelligence",description:"Check timetable-based room status",icon:"business-outline",action:()=>service("rooms")},
 {title:"Curriculum library",description:"Available official course outlines",icon:"library-outline",action:()=>router.push("/course-library")},
 {title:"Faculty ERP",description:"Official timetable and records",icon:"calendar-outline",action:()=>openExternal(ERP_URL)},
 {title:"Document intelligence",description:"Analyze public academic notices",icon:"document-text-outline",action:()=>service("documents")},
 {title:"Campus facilities",description:"Find labs and university facilities",icon:"map-outline",action:()=>router.push("/campus-directory")},
 {title:"University services",description:"Published support contacts and policies",icon:"headset-outline",action:()=>service("assist")}
 ];
 return <SafeAreaView style={s.screen} edges={["top"]}><ScrollView contentContainerStyle={s.content}>
 <PageTitle title={parent?"Family workspace":"Teaching workspace"} subtitle={parent?"Support your child's university journey.":"Plan, guide and support your students."}/>
 <LinearGradient colors={parent?["#19463D","#172820"]:["#253D57","#182633"]} style={{borderRadius:22,padding:20,gap:12}}>
 <Ionicons name={parent?"people-outline":"school-outline"} size={35} color={parent?"#A3E3C9":"#9CD0FF"}/>
 <Text style={{color:"#FFF",fontSize:24,fontWeight:"900"}}>{parent?"Stay connected to their progress.":"Make mentoring more meaningful."}</Text>
 <Muted>{parent?"View linked learning progress and teacher feedback with an authorized fictional demo account.":"Review assigned students, topic mastery and provide mentor feedback with a fictional demo account."}</Muted>
 <Button title={parent?"Linked child progress":"Assigned student progress"} icon="stats-chart-outline" onPress={()=>router.push("/learning")}/>
 <Muted>Protected demonstration: laptop loopback only. No live ERP synchronization.</Muted>
 </LinearGradient>
 <H2>{parent?"Plan and support":"Teaching essentials"}</H2>
 {[0,2,4].map(i=><View key={i} style={{flexDirection:"row",gap:10}}>{items.slice(i,i+2).map(a=><Pressable key={a.title} accessibilityRole="button" onPress={a.action} style={[s.card,{flex:1,minWidth:0,padding:14}]}><Ionicons name={a.icon} size={26} color={parent?"#A3E3C9":"#9CD0FF"}/><Text style={{color:C.ink,fontWeight:"800",fontSize:16}}>{a.title}</Text><Muted>{a.description}</Muted></Pressable>)}</View>)}
 <Muted>QAMPUS is an independent prototype. The selected workspace is a preference, not proof of identity or university authorization.</Muted>
 </ScrollView></SafeAreaView>
}
