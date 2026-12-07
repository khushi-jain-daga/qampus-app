import React from "react";
import {ScrollView,Text} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {C,s,Card,PageTitle,H2,Muted,Button} from "@/components/qampus-ui";
import {useRole,type Role} from "@/components/qampus-role";
import {QAMPUS_API_URL} from "@/constants/api";
export default function Profile(){const {role,setRole}=useRole();return <SafeAreaView style={s.screen} edges={["top"]}><ScrollView contentContainerStyle={s.content}><PageTitle title="Your workspace" subtitle="Choose your experience without sharing personal information."/><Card><H2>Display persona</H2>{(["Student","Parent","Faculty"] as Role[]).map(r=><Button key={r} title={r+(role===r?" · selected":"")} secondary={role!==r} onPress={()=>setRole(r)}/>)}<Muted>This is not authentication or a university role assignment. The selection resets when the app restarts.</Muted></Card><Card><H2>Backend connection</H2><Text style={{color:C.ink,fontSize:14}}>{QAMPUS_API_URL}</Text><Muted>Set EXPO_PUBLIC_QAMPUS_API_URL before starting Expo. Do not send private information through an untrusted tunnel.</Muted></Card><Card><H2>About QAMPUS</H2><Muted>Independent CSE major project prototype. Evidence-based institutional information, not an official JECRC service. Source information may change.</Muted></Card></ScrollView></SafeAreaView>}
