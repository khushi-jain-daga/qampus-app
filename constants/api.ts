import Constants from "expo-constants";
import {Platform} from "react-native";
const host=Constants.expoConfig?.hostUri?.split(":")[0];
const inferred=Platform.OS!=="web"&&host&&/^\d{1,3}(\.\d{1,3}){3}$/.test(host)?"http://"+host+":8000":"http://127.0.0.1:8000";
export let QAMPUS_API_URL=(process.env.EXPO_PUBLIC_QAMPUS_API_URL||inferred).replace(/\/$/,"");
export function setLocalApiUrl(value:string){
 const u=new URL(value.trim());
 const octets=u.hostname.split(".").map(Number);
 const ip=octets.length===4&&octets.every(n=>Number.isInteger(n)&&n>=0&&n<=255);
 const privateIp=ip&&(octets[0]===10||octets[0]===127||(octets[0]===192&&octets[1]===168)||(octets[0]===172&&octets[1]>=16&&octets[1]<=31));
 if(u.protocol!=="http:"||!(u.hostname==="localhost"||privateIp)||u.username||u.password||u.pathname!=="/"||u.search||u.hash)throw Error("Enter a local address such as http://192.168.1.20:8000.");
 QAMPUS_API_URL=u.origin;return QAMPUS_API_URL;
}
export function qampusApiUrl(path:string){return QAMPUS_API_URL+(path.startsWith("/")?path:"/"+path)}
export const qampusApiHeaders:Record<string,string>={"Content-Type":"application/json"};
