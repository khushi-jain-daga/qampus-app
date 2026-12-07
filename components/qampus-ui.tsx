import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Alert, Linking, Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { qampusApiHeaders, qampusApiUrl } from "@/constants/api";

export const C={navy:"#E33B4C",navy2:"#32171C",ink:"#FFFFFF",muted:"#BDBDC3",bg:"#09090B",white:"#18181C",line:"#34343B",gold:"#FF818B",goldLight:"#3D1D24",green:"#81D8B0",red:"#FF999F"};
export type IconName=React.ComponentProps<typeof Ionicons>["name"];
export type Source={id?:string;title?:string;url?:string;status?:string;reviewed_on?:string;page?:number;branch?:string;published?:string;deadline?:string;score?:number};
export type RecordItem={id:string;title?:string;programme?:string;name?:string;summary?:string;session?:string;status?:string;annual?:number;one_time?:number|null;duration_options?:number[];source?:Source;value?:{category?:string;building?:string|null;address?:string;map_url?:string;office?:string;email?:string|null;phone?:string|null;steps?:string[];included?:string;electricity?:string;kind?:string;tags?:string[]}};
export async function request<T>(path:string,body?:unknown,signal?:AbortSignal):Promise<T>{
 const controller=new AbortController();const abort=()=>controller.abort();if(signal?.aborted)abort();signal?.addEventListener("abort",abort);const timer=setTimeout(abort,12000);try{const res=await fetch(qampusApiUrl(path),{method:body===undefined?"GET":"POST",headers:qampusApiHeaders,body:body===undefined?undefined:JSON.stringify(body),signal:controller.signal});if(!res.ok)throw new Error("Request failed ("+res.status+").");return await res.json() as T;}finally{clearTimeout(timer);signal?.removeEventListener("abort",abort)}
}
export function openExternal(url?:string){
 if(!url||!/^https:\/\//i.test(url)&&!/^http:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?(?:\/|$)/i.test(url))return;
 Linking.openURL(url).catch(()=>Alert.alert("Cannot open link","Please try again in your browser."));
}
export function Card({children,style}:{children:React.ReactNode;style?:ViewStyle}){return <View style={[s.card,style]}>{children}</View>}
export function Label({children}:{children:React.ReactNode}){return <Text style={s.label}>{children}</Text>}
export function H2({children}:{children:React.ReactNode}){return <Text style={s.h2}>{children}</Text>}
export function Muted({children}:{children:React.ReactNode}){return <Text style={s.muted}>{children}</Text>}
export function Button({title,onPress,icon,secondary=false,disabled=false}:{title:string;onPress:()=>void;icon?:IconName;secondary?:boolean;disabled?:boolean}){
 return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({pressed})=>[s.button,secondary&&s.secondary,(pressed||disabled)&&{opacity:.65}]}>{icon&&<Ionicons name={icon} size={19} color={secondary?C.gold:C.bg}/>}<Text style={[s.buttonText,secondary&&{color:C.gold}]}>{title}</Text></Pressable>
}
export function Chip({title,selected,onPress}:{title:string;selected:boolean;onPress:()=>void}){return <Pressable accessibilityRole="button" accessibilityState={{selected}} onPress={onPress} style={[s.chip,selected&&{backgroundColor:C.navy,borderColor:C.navy}]}><Text style={{color:selected?"#FFFFFF":C.ink,fontWeight:"600",fontSize:13}}>{title}</Text></Pressable>}
export function SourceLink({source}:{source?:Source}){if(!source?.url)return null;return <Pressable accessibilityRole="link" onPress={()=>openExternal(source.url)} style={s.source}><Ionicons name="link-outline" size={16} color={C.green}/><Text style={s.sourceText}>{source.title||"Open source"}{source.page?" · p. "+source.page:""}</Text><Ionicons name="open-outline" size={14} color={C.green}/></Pressable>}
export function Status({loading,error,onRetry}:{loading:boolean;error:string;onRetry:()=>void}){return loading?<View style={s.state}><ActivityIndicator color={C.navy}/><Muted>Loading from QAMPUS…</Muted></View>:error?<Card><Text style={{color:C.red,fontWeight:"700"}}>Connection unavailable</Text><Muted>{error}</Muted><Button title="Try again" secondary onPress={onRetry}/></Card>:null}
export function PageTitle({title,subtitle}:{title:string;subtitle:string}){return <View style={{gap:5,marginBottom:5}}><Label>QAMPUS</Label><Text style={s.pageTitle}>{title}</Text><Muted>{subtitle}</Muted></View>}
export function money(n:number){return "₹"+n.toLocaleString("en-IN")}
export const s=StyleSheet.create({screen:{flex:1,backgroundColor:C.bg},content:{padding:18,gap:12,paddingBottom:36,width:"100%",maxWidth:1120,alignSelf:"center"},card:{backgroundColor:C.white,borderRadius:18,borderWidth:1,borderColor:C.line,padding:16,gap:10},label:{color:C.gold,fontSize:11,fontWeight:"800",letterSpacing:.7},h2:{fontSize:19,fontWeight:"800",color:C.ink},muted:{color:C.muted,fontSize:13,lineHeight:19},body:{color:C.ink,fontSize:15,lineHeight:22},pageTitle:{fontSize:30,fontWeight:"800",color:C.ink,letterSpacing:-.7},button:{backgroundColor:C.navy,borderRadius:12,paddingVertical:13,paddingHorizontal:15,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:8,minHeight:46},secondary:{backgroundColor:C.white,borderWidth:1,borderColor:C.line},buttonText:{color:"#FFFFFF",fontWeight:"700",fontSize:14},chip:{borderWidth:1,borderColor:C.line,backgroundColor:C.white,borderRadius:20,paddingHorizontal:12,paddingVertical:9},row:{flexDirection:"row",alignItems:"center",gap:10},wrap:{flexDirection:"row",flexWrap:"wrap",gap:8},input:{backgroundColor:C.white,borderColor:C.line,borderWidth:1,borderRadius:12,padding:12,fontSize:15,color:C.ink,minHeight:46},source:{flexDirection:"row",gap:6,alignItems:"center",paddingVertical:5},sourceText:{fontSize:13,color:C.green,fontWeight:"600",flex:1},state:{padding:24,gap:10,alignItems:"center"}});
