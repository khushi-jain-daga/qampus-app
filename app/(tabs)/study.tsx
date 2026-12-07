import React,{useState,useEffect} from "react";
import {ScrollView,View,Text,TextInput,Pressable} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {useRouter,useLocalSearchParams} from "expo-router";
import {Ionicons} from "@expo/vector-icons";
import {LinearGradient} from "expo-linear-gradient";
import {C,s,Card,H2,Muted,Label,Button,Chip,PageTitle,openExternal} from "@/components/qampus-ui";
import {resources} from "@/constants/study-resources";
import Journey from "@/components/journey";
import CertificateLibrary from "@/components/certificate-library";
import ResponsiveGrid from "@/components/responsive-grid";
import VideoCard from "@/components/video-card";
export default function Study(){
 const router=useRouter(),params=useLocalSearchParams<{section?:string}>(),[section,setSection]=useState("Overview"),[filter,setFilter]=useState("All"),[query,setQuery]=useState("");
 const sections=["Overview","Certificates","Lectures","Roadmap"];
 useEffect(()=>{if(params.section&&["Overview","Certificates","Lectures","Roadmap"].includes(params.section))setSection(params.section)},[params.section]);
 const shown=resources.filter(r=>(filter==="All"||r.category===filter)&&[r.subject,r.title,r.topics,r.provider].join(" ").toLowerCase().includes(query.toLowerCase()));
 return <SafeAreaView style={s.screen} edges={["top"]}><ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled"><PageTitle title="Learning studio" subtitle="Courses, practice, certificates and career preparation."/><View style={s.wrap}>{sections.map(x=><Chip key={x} title={x} selected={section===x} onPress={()=>setSection(x)}/>)}</View>
 {section==="Overview"&&<><LinearGradient colors={["#293F55","#172630"]} style={{borderRadius:22,padding:20,gap:12}}><Label>LEARNING & CERTIFICATION</Label><Text style={{color:C.ink,fontSize:28,fontWeight:"900"}}>Learn. Practice. Build.</Text><Muted>Choose a learning path and turn knowledge into practical, documented outcomes.</Muted><Button title="Explore certificate courses" onPress={()=>setSection("Certificates")}/><Button title="Start practice" secondary onPress={()=>router.push("/code-arena")}/></LinearGradient><ResponsiveGrid maxColumns={2} minCard={220}>{[{title:"Free lectures",body:"Academic and career resources",icon:"play-circle-outline" as const,action:()=>setSection("Lectures")},{title:"My four-year journey",body:"Eight semesters of structured growth",icon:"map-outline" as const,action:()=>setSection("Roadmap")},{title:"Course library",body:"Official available course outlines",icon:"library-outline" as const,action:()=>router.push("/course-library")},{title:"Monthly skill sprint",body:"Four outcomes to build each month",icon:"calendar-outline" as const,action:()=>router.push({pathname:"/(tabs)/growth",params:{section:"Monthly"}})}].map(x=><Pressable key={x.title} accessibilityRole="button" onPress={x.action} style={[s.card,{flex:1}]}><Ionicons name={x.icon} color={C.gold} size={28}/><H2>{x.title}</H2><Muted>{x.body}</Muted></Pressable>)}</ResponsiveGrid><H2>Featured lesson</H2><VideoCard id="nLRL_NcnK-4" title="Introduction to Programming with Python" provider="freeCodeCamp · Harvard CS50"/><Button title="Mentor & linked performance" secondary onPress={()=>router.push("/learning")}/></>}
 {section==="Certificates"&&<CertificateLibrary/>}
 {section==="Roadmap"&&<Journey/>}
 {section==="Lectures"&&<><H2>Free learning resources</H2><Muted>Provider courses and public videos; supplementary, not official unit-by-unit syllabus coverage.</Muted><TextInput style={s.input} value={query} onChangeText={setQuery} placeholderTextColor={C.muted} placeholder="Find a subject or skill"/><View style={s.wrap}>{["All","Academics","Career"].map(x=><Chip key={x} title={x} selected={x===filter} onPress={()=>setFilter(x)}/>)}</View><ResponsiveGrid maxColumns={2}>{shown.map(r=><Card key={r.id} style={{flex:1}}><Label>{r.provider.toUpperCase()}</Label><H2>{r.subject}</H2><Text style={s.body}>{r.title}</Text><Muted>{r.topics}</Muted><Button title="Open learning resource" icon={r.kind.startsWith("YouTube")?"play-circle-outline":"book-outline"} secondary onPress={()=>openExternal(r.url)}/></Card>)}</ResponsiveGrid>{!shown.length&&<Muted>No matching resources.</Muted>}</>}
 </ScrollView></SafeAreaView>
}
