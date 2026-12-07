export const destinations=[
{id:"academic",title:"Academics",group:"Academic",terms:"subjects attendance fees results timetable academic records"},
{id:"calendar",title:"JU Calendar",group:"Academic",terms:"exam dates holidays festival schedule semester registration"},
{id:"planner",title:"My planner",group:"Academic",terms:"assignment tasks deadlines todo personal agenda"},
{id:"library",title:"Course library",group:"Learn",terms:"syllabus curriculum credits semester courses"},
{id:"lectures",title:"Lectures & labs",group:"Learn",terms:"videos tutorials online lecture virtual lab"},
{id:"certificates",title:"Certificate courses",group:"Learn",terms:"Harvard CS50 NPTEL freeCodeCamp credential certification"},
{id:"roadmap",title:"Four-year roadmap",group:"Learn",terms:"career semester pathway direction year plan"},
{id:"practice",title:"Coding practice",group:"Learn",terms:"DSA algorithm quizzes programming question"},
{id:"monthly",title:"Monthly skills",group:"Growth",terms:"skill weekly learn goal"},
{id:"projects",title:"Project Studio",group:"Growth",terms:"build programming research portfolio mentor engineering project"},
{id:"network",title:"JECRC Connect",group:"Growth",terms:"LinkedIn leaders alumni professional portfolio post studio"},
{id:"passport",title:"Growth Passport",group:"Growth",terms:"XP achievements badges progress learning records"},
{id:"campus",title:"Campus Life",group:"Campus",terms:"events stories films festivals clubs"},
{id:"workshops",title:"Workshops & meetings",group:"Campus",terms:"training Makerspace innovation seminars"},
{id:"directory",title:"Campus directory",group:"Campus",terms:"buildings library cafe location rooms"},
{id:"tour",title:"Interactive campus tour",group:"Campus",terms:"360 panoramic photographs virtual navigation"},
{id:"university",title:"Know your university",group:"Campus",terms:"leadership HoD dean faculty designations"},
{id:"hostels",title:"Hostels",group:"Services",terms:"accommodation mess room residence"},
{id:"rooms",title:"Classroom intelligence",group:"Services",terms:"room status scheduled free classroom"},
{id:"documents",title:"Notice intelligence",group:"Services",terms:"document analysis extract deadlines report"}
] as const;
export type DestinationId=typeof destinations[number]["id"];
const tokens=(x:string):string[]=>x.toLowerCase().match(/[a-z0-9]+/g)||[];
export function findDestinations(query:string){
 const q=[...new Set(tokens(query))];
 if(!q.length)return destinations.slice(0,6);
 return destinations.map(d=>{const title=d.title.toLowerCase(),all=tokens(d.title+" "+d.terms+" "+d.group);const score=q.reduce((n,t)=>n+(tokens(title).includes(t)?6:all.includes(t)?3:all.some(w=>w.startsWith(t)&&t.length>=2)?1:0),0)+(title.includes(query.trim().toLowerCase())?5:0);return {d,score}}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.d.title.localeCompare(b.d.title)).slice(0,8).map(x=>x.d);
}
