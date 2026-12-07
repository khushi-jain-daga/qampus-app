export type Activity={id:string;label:string;category:"Skill"|"Project"|"Professional"|"Reflection";xp:number;day:string;evidence?:string};
export type Application={id:string;company:string;status:"Saved"|"Applied"|"Interview"|"Offer"|"Closed"};
export type GrowthState={activities:Activity[];saved:string[];interests:string[];applications:Application[];professionalDraft?:{format:string;title:string;outcome:string;next:string;link:string};savedLectures?:string[];showSampleProgress?:boolean;vivaDemo?:VivaDemo;certificationPlans?:string[];monthlySkills?:Record<string,string>;journey?:{semester:number;track:string}};
export const emptyGrowth:GrowthState={activities:[],saved:[],interests:[],applications:[]};
export function localDay(date=new Date()){const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);return ["year","month","day"].map(t=>parts.find(p=>p.type===t)?.value).join("-")}
export function addActivity(state:GrowthState,event:Activity):GrowthState{if(state.activities.some(a=>a.id===event.id)||state.activities.length>=1000||!event.id||!Number.isInteger(event.xp)||event.xp<0||event.xp>100)return state;return {...state,activities:[event,...state.activities]}}
export function toggle(list:string[],id:string){return list.includes(id)?list.filter(x=>x!==id):[...list,id]}
export function totals(state:GrowthState,day=localDay()){const xp=state.activities.reduce((sum,a)=>sum+a.xp,0);const daily=state.activities.filter(a=>a.day===day).length;return {xp,level:1+Math.floor(xp/100),daily,activeDays:new Set(state.activities.map(a=>a.day)).size}}
export function rankEvents<T extends {id:string;tags:string[];state:string}>(events:T[],interests:string[]):T[]{const score=(e:T)=>e.tags.filter(t=>interests.includes(t)).length;return [...events].sort((a,b)=>Number(a.state==="historical")-Number(b.state==="historical")||score(b)-score(a)||a.id.localeCompare(b.id))}
export function validEvidence(url:string){if(!url)return true;try{const u=new URL(url);return u.protocol==="https:"&&!u.username&&!u.password&&url.length<=300}catch{return false}}

export const journeyTracks=["Software","AI & data","Cybersecurity","Entrepreneurship","Research & communication"] as const;
const foundations=["Build study habits and explore campus","Practice fundamentals and join a community","Build a small project and document it","Strengthen core skills and teamwork","Create an evidence-backed portfolio","Explore internships and professional networks","Complete an advanced project and seek feedback","Prepare applications and reflect on your growth"];
const paths:Record<string,string[]>={Software:["python","git","web","web","security","communication","web","git"],"AI & data":["python","git","ai","python","ai","research","ai","communication"],Cybersecurity:["python","git","security","web","security","research","security","communication"],Entrepreneurship:["communication","business","design","web","business","communication","business","git"],"Research & communication":["communication","research","python","research","research","design","research","communication"]};
export function journeySteps(track:string){const p=paths[track]||paths.Software;return foundations.map((goal,i)=>({semester:i+1,goal,skill:p[i]}))}

export type VivaDemo={solved:string[];attempts:number;projectStatus:"draft"|"pending"|"reviewed";feedback:string;tasks:string[]};
export const freshVivaDemo:VivaDemo={solved:[],attempts:0,projectStatus:"draft",feedback:"",tasks:[]};
export function demoAnswer(d:VivaDemo,id:string,correct:boolean):VivaDemo{return {...d,attempts:d.attempts+1,solved:correct&&!d.solved.includes(id)?[...d.solved,id]:d.solved}};
