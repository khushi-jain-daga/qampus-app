import React from "react";
import {View,Text} from "react-native";
export default function QampusBrand({compact=false}:{compact?:boolean}){
 return <View style={{flexDirection:"row",alignItems:"center",gap:12,flexShrink:1}}><View style={{width:compact?40:48,height:compact?40:48,borderRadius:12,backgroundColor:"#8B263B",borderWidth:1,borderColor:"#B95C69",justifyContent:"center",alignItems:"center"}}><Text style={{fontSize:compact?30:36,fontWeight:"800",color:"#F6E5C9",lineHeight:compact?36:42,letterSpacing:-3,marginRight:3}}>Q</Text></View><View style={{flexShrink:1,gap:2}}><Text style={{color:"#F7F4ED",fontSize:compact?24:29,lineHeight:compact?28:34,fontWeight:"900",letterSpacing:3}}>QAMPUS</Text><Text style={{color:"#E8C58B",fontSize:9,letterSpacing:1.5,fontWeight:"700"}}>UNIVERSITY INTELLIGENCE</Text></View></View>
}
