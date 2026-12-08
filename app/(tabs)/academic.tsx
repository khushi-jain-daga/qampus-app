import React,{useEffect,useState} from "react";
import {ScrollView,Text,TextInput,View,Pressable} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {useRouter,useLocalSearchParams} from "expo-router";
import {Ionicons} from "@expo/vector-icons";
import {C,s,Card,H2,Muted,Label,Button,Chip,PageTitle,openExternal,type IconName} from "@/components/qampus-ui";
import {useRole} from "@/components/qampus-role";
import {LinearGradient} from "expo-linear-gradient";
import {exampleCourses,resources,ERP_URL} from "@/constants/study-resources";
import {JUCalendar} from "@/components/ju-experience";
import UniversityDay from "@/components/university-day";
import SampleProgress from "@/components/sample-progress";
import ju from "@/constants/ju-experience.json";
import {localDay} from "@/components/growth-engine";
import {WorkspaceTabs,ActionTile,SectionHeading} from "@/components/workspace-ui";
import ResponsiveGrid from "@/components/responsive-grid";
function StudentAcademic(){
 const router=useRouter(),params=useLocalSearchParams<{tab?:string}>();const [tab,setTab]=useState("Overview"),[held,setHeld]=useState(""),[present,setPresent]=useState(""),[remaining,setRemaining]=useState("");

 useEffect(()=>{if(params.tab&&["Overview","Calendar","Subjects","Attendance","Records"].includes(params.tab))setTab(params.tab)},[params.tab]);
 const h=Number(held),p=Number(present),r=Number(remaining),valid=[held,present,remaining].every(x=>/^\d{1,4}$/.test(x))&&h>0&&p<=h,required=Math.max(0,Math.ceil(.75*(h+r))-p);
 const today=localDay(),next=ju.dates.filter(e=>e.end>=today).sort((a,b)=>a.start.localeCompare(b.start)).slice(0,4);
 const actions:{title:string;description:string;icon:IconName;action:()=>void}[]=[
 {title:"Course library",description:"Search official programme outlines",icon:"library-outline",action:()=>router.push("/course-library")},
 {title:"Free lectures",description:"Subject learning and coding practice",icon:"play-circle-outline",action:()=>router.push("/(tabs)/study")},
 {title:"My planner",description:"Organize assignments and exam preparation",icon:"list-outline",action:()=>router.push("/(tabs)/planner")},
 {title:"Mentor review",description:"Linked performance and project feedback",icon:"people-outline",action:()=>router.push("/learning")},
 {title:"Notice intelligence",description:"Extract tasks from academic notices",icon:"document-text-outline",action:()=>router.push({pathname:"/services",params:{mode:"documents"}})},
 {title:"Attendance planning",description:"Calculate attendance scenarios",icon:"stats-chart-outline",action:()=>setTab("Attendance")}
 ];
 return <SafeAreaView style={s.screen} edges={["top"]}><ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled"><PageTitle title="Academic workspace" subtitle="JECRC University · academic session 2026–27"/><WorkspaceTabs items={[{id:"Overview",label:"Overview",icon:"grid-outline"},{id:"Calendar",label:"JU Calendar",icon:"calendar-outline"},{id:"Subjects",label:"Subjects",icon:"book-outline"},{id:"Attendance",label:"Attendance",icon:"stats-chart-outline"},{id:"Records",label:"University records",icon:"folder-open-outline"}]} value={tab} onChange={setTab}/>
 {tab==="Overview"&&<><ResponsiveGrid maxColumns={2} minCard={340}><Card style={{flex:1,borderTopWidth:4,borderTopColor:"#C78286",gap:12}}><Label>2026–27 · PUBLISHED ACADEMIC CALENDAR</Label><H2>Upcoming academic dates</H2>{next.map(e=><Pressable key={e.id} accessibilityRole="button" onPress={()=>setTab("Calendar")} style={{flexDirection:"row",alignItems:"center",gap:12,borderTopWidth:1,borderTopColor:C.line,paddingTop:10}}><View style={{width:54,backgroundColor:"#3C232A",padding:8,borderRadius:10,alignItems:"center"}}><Text style={{fontSize:21,fontWeight:"800",color:"#F3B6B6"}}>{e.start.slice(8)}</Text><Muted>{new Date(e.start+"T00:00:00Z").toLocaleDateString("en-IN",{month:"short",timeZone:"UTC"})}</Muted></View><View style={{flex:1}}><Text style={s.body}>{e.title}</Text><Muted>{e.start<=today?"In progress":e.kind} · {e.start}{e.end!==e.start?" – "+e.end:""}</Muted></View><Ionicons name="chevron-forward" color={C.gold} size={18}/></Pressable>)}{!next.length&&<Muted>Check the university for a newer academic calendar.</Muted>}<Button title="View JU Calendar" secondary onPress={()=>setTab("Calendar")}/><Muted>Published schedule; programme-specific changes may apply.</Muted></Card><UniversityDay/></ResponsiveGrid><SampleProgress/><SectionHeading title="Academic services" description="Organize classes, learning materials and academic work."/><ResponsiveGrid maxColumns={3} minCard={225}>{actions.map((a,i)=><ActionTile key={a.title} title={a.title} description={a.description} icon={a.icon} accent={["#E6BF68","#93C8F3","#8AD2B0","#BCA8ED","#93C8F3","#8AD2B0"][i]} onPress={a.action}/>)}</ResponsiveGrid><Card><H2>Timetable conflict resolver</H2><Muted>Detect room, faculty and student-group collisions in a proposed schedule.</Muted><Button title="Open timetable intelligence" secondary onPress={()=>router.push({pathname:"/engineering-lab",params:{section:"Timetable"}})}/></Card><SectionHeading title="Official university records"/><Card><View style={s.row}><Ionicons name="school-outline" color={C.gold} size={30}/><View style={{flex:1}}><H2>JECRC student ERP</H2><Muted>Timetable, attendance, results and fees · authorized university account required.</Muted></View></View><Button title="Open university records" secondary onPress={()=>setTab("Records")}/></Card></>}
 {tab==="Calendar"&&<JUCalendar/>}
 {tab==="Subjects"&&<><Card><Label>ACADEMIC RESOURCE LIBRARY</Label><H2>Find your course outline</H2><Muted>Official source-linked CSE Cyber Security cohort is available. Other programmes need verified course files.</Muted><Button title="Browse official course outlines" onPress={()=>router.push("/course-library")}/><Button title="Explore free lecture resources" secondary onPress={()=>router.push("/(tabs)/study")}/></Card><SectionHeading title="Example CSE semester VII" description="Reference list, not personal enrolment or a complete scheme."/><ResponsiveGrid maxColumns={2} minCard={280}>{exampleCourses.map(c=><Card key={c.code} style={{flex:1}}><Label>{c.code} · {c.type.toUpperCase()}</Label><H2>{c.title}</H2>{resources.filter(v=>v.id===c.resource).map(v=><Button key={v.id} title={"Study: "+v.title} secondary onPress={()=>openExternal(v.url)}/>)}</Card>)}</ResponsiveGrid></>}
 {tab==="Attendance"&&<Card><H2>Attendance what-if calculator</H2><Muted>Illustrative 75% threshold, not official eligibility. Enter counts for a single subject.</Muted>{[{title:"Classes conducted",value:held,set:setHeld},{title:"Classes attended",value:present,set:setPresent},{title:"Expected remaining classes",value:remaining,set:setRemaining}].map(f=><View key={f.title} style={{gap:5}}><Muted>{f.title}</Muted><TextInput style={s.input} placeholderTextColor={C.muted} keyboardType="numeric" value={f.value} onChangeText={f.set} maxLength={4} placeholder="0"/></View>)}{valid?<><H2>{(100*p/h).toFixed(1)}% current attendance</H2><Text style={[s.body,{color:required>r?C.red:C.green}]}>{required>r?"Target cannot be reached with stated remaining classes.":required+" of "+r+" remaining classes needed to reach 75%."}</Text><Muted>{required<=r?"Estimated safe absences: "+(r-required):"Consult your academic advisor."}</Muted></>:<Muted>Enter valid whole numbers, attended ≤ conducted.</Muted>}</Card>}
 {tab==="Records"&&<Card><Label>OFFICIAL PORTALS</Label><H2>University records</H2><Muted>QAMPUS does not retrieve private attendance, marks, timetable or fees. Use your authorized university account.</Muted><Button title="ERP · timetable, attendance & fees" onPress={()=>openExternal(ERP_URL)}/><Button title="Published programme fees" secondary onPress={()=>router.push({pathname:"/services",params:{mode:"knowledge"}})}/><Button title="Official academic calendar" secondary onPress={()=>openExternal("https://jecrcuniversity.edu.in/academic-calendar/")}/><Button title="University support" secondary onPress={()=>router.push({pathname:"/services",params:{mode:"assist"}})}/></Card>}
 </ScrollView></SafeAreaView>
}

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
 <SampleProgress/><H2>{parent?"Plan and support":"Teaching essentials"}</H2>
 <ResponsiveGrid maxColumns={3} minCard={235}>{items.map(a=><ActionTile key={a.title} title={a.title} description={a.description} icon={a.icon} accent={parent?"#A3E3C9":"#9CD0FF"} onPress={a.action}/>)}</ResponsiveGrid>
 <Muted>QAMPUS is an independent prototype. The selected workspace is a preference, not proof of identity or university authorization.</Muted>
 </ScrollView></SafeAreaView>
}
