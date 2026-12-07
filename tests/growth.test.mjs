import test from "node:test";
import assert from "node:assert/strict";
import {addActivity,emptyGrowth,totals,toggle,rankEvents,validEvidence,localDay} from "../components/growth-engine.ts";
test("one reward per milestone",()=>{const a={id:"skill:1",label:"Test",category:"Skill",xp:20,day:"2026-12-08"};const one=addActivity(emptyGrowth,a);assert.equal(addActivity(one,a),one);assert.equal(totals(one,"2026-12-08").xp,20);assert.equal(totals(one,"2026-12-08").daily,1)});
test("reject invalid reward",()=>assert.equal(addActivity(emptyGrowth,{id:"bad",xp:101}),emptyGrowth));
test("toggle saved entry",()=>assert.deepEqual(toggle(toggle([],"a"),"a"),[]));
test("interest ranking and historical ordering",()=>assert.deepEqual(rankEvents([{id:"a",tags:[],state:"window_unknown"},{id:"b",tags:["coding"],state:"window_unknown"},{id:"c",tags:["coding"],state:"historical"}],["coding"]).map(x=>x.id),["b","a","c"]));
test("evidence HTTPS only",()=>{assert.equal(validEvidence("https://github.com/example"),true);assert.equal(validEvidence("javascript:alert(1)"),false);assert.equal(validEvidence("https://user:pass@example.com"),false)});
test("India day boundary",()=>assert.equal(localDay(new Date("2026-12-07T19:00:00Z")),"2026-12-08"));
