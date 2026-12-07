import React,{createContext,useContext,useState} from "react";
export type Role="Student"|"Parent"|"Faculty";
const Context=createContext<{role:Role;setRole:(role:Role)=>void;chosen:boolean;chooseAgain:()=>void}>({role:"Student",setRole:()=>{},chosen:false,chooseAgain:()=>{}});
export function RoleProvider({children}:{children:React.ReactNode}){const [role,setCurrent]=useState<Role>("Student"),[chosen,setChosen]=useState(false);function setRole(r:Role){setCurrent(r);setChosen(true)}return <Context.Provider value={{role,setRole,chosen,chooseAgain:()=>setChosen(false)}}>{children}</Context.Provider>}
export const useRole=()=>useContext(Context);
