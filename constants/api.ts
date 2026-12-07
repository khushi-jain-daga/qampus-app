import Constants from "expo-constants";
import {Platform} from "react-native";
import * as FS from "expo-file-system/legacy";
function metroHost(){
 const raw=Constants.expoConfig?.hostUri||Constants.expoGoConfig?.debuggerHost||"";
 try{const hostname=new URL(raw.includes("://")?raw:"http://"+raw).hostname;return /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)&&!hostname.startsWith("127.")?hostname:""}catch{return ""}
}
const host=metroHost();
const configured=process.env.EXPO_PUBLIC_QAMPUS_API_URL?.trim().replace(/\/$/,"");
const inferred=Platform.OS!=="web"&&host?"http://"+host+":8000":"http://127.0.0.1:8000";
const configuredLoopback=!!configured&&/^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(configured);
export const DEFAULT_API_URL=(Platform.OS!=="web"&&configuredLoopback&&host?inferred:configured||inferred);
export let QAMPUS_API_URL=DEFAULT_API_URL;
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

const backendKey="qampus.backend.v1";
export async function restoreBackendAddress(){
 try{if(configured||Platform.OS!=="web"&&host)return;let raw:string|null=null;if(Platform.OS==="web"){if(typeof localStorage!=="undefined")raw=localStorage.getItem(backendKey)}else if(FS.documentDirectory){const path=FS.documentDirectory+backendKey;if((await FS.getInfoAsync(path)).exists)raw=await FS.readAsStringAsync(path)}if(raw)setLocalApiUrl(raw)}catch{/* invalid or unavailable saved configuration; use inferred URL */}
}
export async function persistBackendAddress(){
 if(Platform.OS==="web"){if(typeof localStorage!=="undefined")localStorage.setItem(backendKey,QAMPUS_API_URL)}
 else if(FS.documentDirectory)await FS.writeAsStringAsync(FS.documentDirectory+backendKey,QAMPUS_API_URL);
 else throw Error("Backend address storage unavailable");
}

export async function resetBackendAddress(){QAMPUS_API_URL=DEFAULT_API_URL;try{if(Platform.OS==="web"){if(typeof localStorage!=="undefined")localStorage.removeItem(backendKey)}else if(FS.documentDirectory)await FS.deleteAsync(FS.documentDirectory+backendKey,{idempotent:true})}catch{/* default still active for this session */}return QAMPUS_API_URL}
