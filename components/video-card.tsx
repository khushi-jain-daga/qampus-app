import React,{useState} from "react";
import {Platform,View,Text,Pressable,Image} from "react-native";
import {WebView} from "react-native-webview";
import Constants from "expo-constants";
import {Ionicons} from "@expo/vector-icons";
import {useIsFocused} from "@react-navigation/native";
import {C,s,Card,H2,Label,Muted,Button,openExternal} from "@/components/qampus-ui";
export default function VideoCard({id,title,provider,initialPlay=false,compact=false}:{id:string;title:string;provider:string;initialPlay?:boolean;compact?:boolean}){
 const [play,setPlay]=useState(initialPlay),[failed,setFailed]=useState(false),focused=useIsFocused();
 if(!/^[A-Za-z0-9_-]{11}$/.test(id))return null;
 const watch="https://www.youtube.com/watch?v="+id,embed="https://www.youtube-nocookie.com/embed/"+id+"?playsinline=1&rel=0&autoplay=1";
 const appId=Platform.OS==="android"?Constants.expoConfig?.android?.package:Constants.expoConfig?.ios?.bundleIdentifier;
 const source={uri:embed,...(appId?{headers:{Referer:"https://"+appId.toLowerCase()+"/"}}:{})};
 const playing=play&&focused&&!failed;
 return <Card style={{padding:compact?0:12,overflow:"hidden"}}><View style={{aspectRatio:16/9,minHeight:200,backgroundColor:"#242424",borderRadius:compact?0:12,overflow:"hidden"}}>{!playing?<Pressable accessibilityRole="button" accessibilityLabel={"Play "+title} onPress={()=>{setFailed(false);setPlay(true)}} style={{flex:1,justifyContent:"center",alignItems:"center"}}><Image source={{uri:"https://i.ytimg.com/vi/"+id+"/hqdefault.jpg"}} style={{position:"absolute",width:"100%",height:"100%"}} resizeMode="cover"/><View style={{backgroundColor:"#B52D38",borderRadius:28,padding:12}}><Ionicons name="play" color="#FFF" size={30}/></View></Pressable>:Platform.OS==="web"?React.createElement("iframe",{src:embed,title,allow:"autoplay; encrypted-media; picture-in-picture; fullscreen",allowFullScreen:true,referrerPolicy:"strict-origin-when-cross-origin",style:{width:"100%",height:"100%",border:0}}):<WebView source={source} allowsFullscreenVideo allowsInlineMediaPlayback mediaPlaybackRequiresUserAction={false} javaScriptEnabled originWhitelist={["https://www.youtube-nocookie.com","https://www.youtube.com"]} onError={()=>setFailed(true)} onHttpError={()=>setFailed(true)} onShouldStartLoadWithRequest={r=>r.url.startsWith("https://www.youtube-nocookie.com/")||r.url.startsWith("https://www.youtube.com/")||r.url==="about:blank"} style={{backgroundColor:"#141414",flex:1}}/>}</View><View style={{padding:compact?14:0,gap:8}}><Label>{provider.toUpperCase()} · VIDEO</Label><H2>{title}</H2>{failed&&<Muted>Embedded playback could not load. Retry or open the original film.</Muted>}<View style={s.row}><View style={{flex:1}}><Button title="Watch on YouTube" secondary onPress={()=>openExternal(watch)}/></View>{play&&<Pressable accessibilityRole="button" onPress={()=>{setPlay(false);setFailed(false)}}><Text style={{color:C.gold,padding:10}}>Close player</Text></Pressable>}</View>{!compact&&<Muted>Original provider video · internet required. Playback is subject to YouTube and device restrictions.</Muted>}</View></Card>
}
