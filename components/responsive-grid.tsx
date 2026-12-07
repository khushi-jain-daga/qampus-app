import React,{useState} from "react";
import {View} from "react-native";
export default function ResponsiveGrid({children,maxColumns=3,minCard=270}:{children:React.ReactNode;maxColumns?:number;minCard?:number}){
 const [available,setAvailable]=useState(0),gap=14;
 const columns=Math.max(1,Math.min(maxColumns,Math.floor((available+gap)/(minCard+gap))));
 const items=React.Children.toArray(children),cardWidth=available?Math.floor((available-(columns-1)*gap)/columns):0;
 return <View onLayout={e=>{const w=Math.floor(e.nativeEvent.layout.width);setAvailable(old=>old===w?old:w)}} style={{width:"100%",flexDirection:"row",flexWrap:"wrap",gap,alignItems:"stretch"}}>{items.map((child,i)=><View key={React.isValidElement(child)&&child.key!=null?child.key:i} style={{width:cardWidth||"100%",minWidth:0,flexGrow:0}}>{child}</View>)}</View>
}
