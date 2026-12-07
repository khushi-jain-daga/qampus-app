import React from "react";
import {View,useWindowDimensions} from "react-native";
export default function ResponsiveGrid({children,maxColumns=3,minCard=270}:{children:React.ReactNode;maxColumns?:number;minCard?:number}){
 const {width}=useWindowDimensions();const available=Math.max(220,Math.min(1120,width-(width>=1060?194:0))-36);
 const columns=Math.max(1,Math.min(maxColumns,Math.floor((available+12)/(minCard+12))));
 const items=React.Children.toArray(children);
 return <View style={{flexDirection:"row",flexWrap:"wrap",gap:12,alignItems:"stretch"}}>{items.map((child,i)=><View key={React.isValidElement(child)&&child.key!=null?child.key:i} style={{width:(columns===1?100:(100-(columns-1)*14/available*100)/columns)+"%" as `${number}%`,minWidth:0}}>{child}</View>)}</View>
}
