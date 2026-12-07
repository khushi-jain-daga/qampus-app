import test from "node:test";
import assert from "node:assert/strict";
import {addActivity,emptyGrowth,totals,toggle,rankEvents,validEvidence,localDay} from "../components/growth-engine.ts";
test("one reward per milestone",()=>{const a={id:"skill:1",label:"Test",category:"Skill",xp:20,day:"2026-12-08"};const one=addActivity(emptyGrowth,a);assert.equal(addActivity(one,a),one);assert.equal(totals(one,"2026-12-08").xp,20);assert.equal(totals(one,"2026-12-08").daily,1)});
test("reject invalid reward",()=>assert.equal(addActivity(emptyGrowth,{id:"bad",xp:101}),emptyGrowth));
test("toggle saved entry",()=>assert.deepEqual(toggle(toggle([],"a"),"a"),[]));
test("interest ranking and historical ordering",()=>assert.deepEqual(rankEvents([{id:"a",tags:[],state:"window_unknown"},{id:"b",tags:["coding"],state:"window_unknown"},{id:"c",tags:["coding"],state:"historical"}],["coding"]).map(x=>x.id),["b","a","c"]));
test("evidence HTTPS only",()=>{assert.equal(validEvidence("https://github.com/example"),true);assert.equal(validEvidence("javascript:alert(1)"),false);assert.equal(validEvidence("https://user:pass@example.com"),false)});
test("India day boundary",()=>assert.equal(localDay(new Date("2026-12-07T19:00:00Z")),"2026-12-08"));

import {readFileSync} from "node:fs";
const network=JSON.parse(readFileSync(new URL("../constants/jecrc-network.json",import.meta.url),"utf8"));
test("JECRC network has unique IDs and source URLs",()=>{assert.equal(new Set(network.map(x=>x.id)).size,network.length);assert.equal(new Set(network.map(x=>x.url)).size,network.length);assert.ok(network.length>=24);for(const x of network){assert.ok(x.name&&x.description&&x.tags&&x.reviewed);const u=new URL(x.url);assert.equal(u.protocol,"https:");assert.ok(/(^|\.)linkedin\.com$|(^|\.)jecrcuniversity\.edu\.in$/.test(u.hostname))}});
test("JECRC leadership links are present",()=>{assert.ok(network.some(x=>x.id==="arpit"&&x.url.endsWith("/arpitjecrc")));assert.ok(network.some(x=>x.id==="dheemant"&&x.url.endsWith("/dheemantagrawal")))});

import {journeyTracks,journeySteps} from "../components/growth-engine.ts";
const growthCatalog=JSON.parse(readFileSync(new URL("../constants/growth-catalog.json",import.meta.url),"utf8"));
test("all five journey tracks cover eight semesters and link to existing skills",()=>{assert.equal(journeyTracks.length,5);for(const track of journeyTracks){const rows=journeySteps(track);assert.deepEqual(rows.map(x=>x.semester),[1,2,3,4,5,6,7,8]);assert.ok(rows.every(x=>growthCatalog.skills.some(s=>s.id===x.skill)&&x.goal.length>0))}});
test("unknown journey tracks have a safe software fallback",()=>assert.deepEqual(journeySteps("unknown"),journeySteps("Software")));

import {demoAnswer,freshVivaDemo} from "../components/growth-engine.ts";
test("viva demo reflects practice attempts and rewards unique correct answers only",()=>{const a=demoAnswer(freshVivaDemo,"q1",false);const b=demoAnswer(a,"q1",true);const c=demoAnswer(b,"q1",true);assert.equal(c.attempts,3);assert.deepEqual(c.solved,["q1"]);assert.equal(freshVivaDemo.attempts,0)});
const people=JSON.parse(readFileSync(new URL("../constants/university-people.json",import.meta.url),"utf8")).people;
test("university directory source and portrait integrity",()=>{assert.ok(people.length>=40);assert.equal(new Set(people.map(x=>x.id)).size,people.length);for(const p of people){assert.ok(p.name&&p.designation&&p.category);assert.equal(new URL(p.url).hostname,"jecrcuniversity.edu.in");if(p.image)assert.equal(new URL(p.image).hostname,"jecrcuniversity.edu.in")}});
const certs=JSON.parse(readFileSync(new URL("../constants/certification-courses.json",import.meta.url),"utf8"));
test("certificate plans include provider requirements and unique IDs",()=>{assert.equal(new Set(certs.map(c=>c.id)).size,certs.length);assert.ok(certs.length>=9);for(const c of certs){assert.equal(new URL(c.url).protocol,"https:");assert.equal(new URL(c.source).protocol,"https:");assert.ok(c.credential)}});

import {findDestinations,destinations} from "../components/campus-search-engine.ts";
test("campus command search ranks exact titles, synonyms and prefixes",()=>{
 assert.equal(findDestinations("LinkedIn")[0].id,"network");
 assert.equal(findDestinations("JU Calendar")[0].id,"calendar");
 assert.equal(findDestinations("certific")[0].id,"certificates");
 assert.equal(findDestinations("zzqxzz").length,0);
 assert.equal(new Set(destinations.map(d=>d.id)).size,destinations.length);
});
