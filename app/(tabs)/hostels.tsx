import React,{useEffect} from "react";
import {ActivityIndicator,View} from "react-native";
import {useRouter} from "expo-router";
export default function HostelDiscovery(){const router=useRouter();useEffect(()=>{router.replace({pathname:"/services",params:{mode:"housing"}})},[router]);return <View style={{flex:1,backgroundColor:"#101113",alignItems:"center",justifyContent:"center"}}><ActivityIndicator color="#E6BF68"/></View>}
