import React,{createContext,useContext,useEffect,useRef,useState} from "react";
import {Platform} from "react-native";
import * as FS from "expo-file-system/legacy";
import {emptyGrowth,type GrowthState} from "@/components/growth-engine";
const KEY="qampus.growth.v1";
type ContextValue={state:GrowthState;ready:boolean;error:string;update:(f:(old:GrowthState)=>GrowthState)=>void};
const Context=createContext<ContextValue>({state:emptyGrowth,ready:false,error:"",update:()=>{}});
async function read():Promise<GrowthState>{let raw:string|null=null;const path=FS.documentDirectory?FS.documentDirectory+KEY+".json":null;if(Platform.OS==="web")raw=localStorage.getItem(KEY);else if(path&&(await FS.getInfoAsync(path)).exists)raw=await FS.readAsStringAsync(path);if(!raw)return emptyGrowth;const d=JSON.parse(raw);if(!d||!["activities","saved","interests","applications"].every(k=>Array.isArray(d[k])))throw Error("Invalid stored data");return {...emptyGrowth,...d}}
async function save(state:GrowthState){const raw=JSON.stringify(state);if(Platform.OS==="web")localStorage.setItem(KEY,raw);else if(FS.documentDirectory)await FS.writeAsStringAsync(FS.documentDirectory+KEY+".json",raw);else throw Error("Storage unavailable")}
export function GrowthProvider({children}:{children:React.ReactNode}){const [state,setState]=useState<GrowthState>(emptyGrowth),[ready,setReady]=useState(false),[error,setError]=useState("");const current=useRef(emptyGrowth),queue=useRef(Promise.resolve());useEffect(()=>{read().then(d=>{current.current=d;setState(d);setReady(true)}).catch(()=>setError("Saved progress could not be loaded. No changes made."))},[]);function update(f:(old:GrowthState)=>GrowthState){if(!ready)return;const next=f(current.current);if(next===current.current)return;current.current=next;setState(next);queue.current=queue.current.catch(()=>{}).then(()=>save(next)).catch(()=>setError("Could not save progress on this device."))}return <Context.Provider value={{state,ready,error,update}}>{children}</Context.Provider>}
export const useGrowth=()=>useContext(Context);
