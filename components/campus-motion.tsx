import React,{useEffect,useState} from "react";
import {AccessibilityInfo,AppState,Image,Platform,Pressable,Text,View} from "react-native";
import {WebView} from "react-native-webview";
import Constants from "expo-constants";
import {useIsFocused} from "@react-navigation/native";
import {Ionicons} from "@expo/vector-icons";
import {C,Muted} from "@/components/qampus-ui";
const id="8AYOHVlOUUM";
const film="https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1&mute=1&loop=1&playlist="+id+"&playsinline=1&controls=1&rel=0";
export default function CampusMotion({height,enabled=true}:{height:number;enabled?:boolean}){
 const focused=useIsFocused(),[reduced,setReduced]=useState(true),[paused,setPaused]=useState(false),[active,setActive]=useState(AppState.currentState==="active"||Platform.OS==="web"),[failed,setFailed]=useState(false);
 useEffect(()=>{let live=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live)setReduced(v)}).catch(()=>{});const sub=AccessibilityInfo.addEventListener("reduceMotionChanged",setReduced);const app=AppState.addEventListener("change",v=>setActive(v==="active"));return()=>{live=false;sub.remove();app.remove()}},[]);
 const playing=enabled&&focused&&active&&!reduced&&!paused&&!failed;
 const appId=Constants.expoConfig?.android?.package||Constants.expoConfig?.ios?.bundleIdentifier;
 return <View style={{gap:6}}><View style={{height,minHeight:200,borderRadius:16,overflow:"hidden",backgroundColor:C.white}}>{playing?Platform.OS==="web"?React.createElement("iframe",{src:film,title:"JECRC campus aerial film — muted loop",allow:"autoplay; encrypted-media; fullscreen; picture-in-picture",allowFullScreen:true,referrerPolicy:"strict-origin-when-cross-origin",style:{width:"100%",height:"100%",border:0}}):<WebView source={{uri:film,...(appId?{headers:{Referer:"https://"+appId.toLowerCase()+"/"}}:{})}} allowsInlineMediaPlayback allowsFullscreenVideo mediaPlaybackRequiresUserAction={false} javaScriptEnabled onError={()=>setFailed(true)} onHttpError={()=>setFailed(true)} originWhitelist={["https://www.youtube-nocookie.com","https://www.youtube.com"]} style={{flex:1,backgroundColor:C.white}}/>:<Image source={require("@/assets/images/Drone-Image-JU.jpg")} resizeMode="cover" style={{width:"100%",height:"100%"}} accessibilityLabel="JECRC aerial photograph"/>}</View><View style={{flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:8}}><Muted>{reduced?"Motion reduced · campus image":failed?"Film unavailable · campus image":playing?"JECRC aerial film · muted autoplay requested":"Campus film paused"}</Muted>{!reduced&&<Pressable accessibilityRole="button" accessibilityLabel={playing?"Pause campus motion":"Resume campus motion"} onPress={()=>{if(failed){setFailed(false);setPaused(false)}else setPaused(v=>!v)}} style={{flexDirection:"row",alignItems:"center",gap:5,padding:8}}><Ionicons name={playing?"pause-circle-outline":"play-circle-outline"} size={20} color={C.gold}/><Text style={{color:C.gold,fontWeight:"700",fontSize:12}}>{playing?"Pause":failed?"Retry":"Resume"}</Text></Pressable>}</View></View>
}
