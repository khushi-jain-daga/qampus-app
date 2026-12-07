import React,{createContext,useContext,useState} from "react";
export type Role="Student"|"Parent"|"Faculty";
const Context=createContext<{role:Role;setRole:(role:Role)=>void}>({role:"Student",setRole:()=>{}});
export function RoleProvider({children}:{children:React.ReactNode}){const [role,setRole]=useState<Role>("Student");return <Context.Provider value={{role,setRole}}>{children}</Context.Provider>}
export const useRole=()=>useContext(Context);
