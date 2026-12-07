import React from "react";
import {View,Text} from "react-native";
export default function QampusBrand({compact=false}:{compact?:boolean}){
 return <View accessibilityLabel="QAMPUS — A Live Intelligence Hub" style={{flexShrink:1,gap:4}}><Text style={{color:"#FFFFFF",fontSize:compact?36:50,lineHeight:compact?40:55,fontWeight:"900",letterSpacing:compact?0.6:1.4}}><Text style={{color:"#FF4053"}}>Q</Text>AMPUS<Text style={{color:"#FF4053"}}>.</Text></Text><View style={{flexDirection:"row",alignItems:"center",gap:6}}><View style={{width:18,height:2,backgroundColor:"#EF3347"}}/><Text style={{color:"#FFFFFF",fontSize:10,fontWeight:"700",letterSpacing:1.3}}>A LIVE INTELLIGENCE HUB</Text></View></View>
}
