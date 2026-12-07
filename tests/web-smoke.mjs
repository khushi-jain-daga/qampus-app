import assert from "node:assert/strict";
import {mkdir,readFile} from "node:fs/promises";
import {chromium} from "playwright";

const base=process.env.QAMPUS_WEB_URL||"http://127.0.0.1:8081";
const api=process.env.QAMPUS_API_URL||"http://127.0.0.1:8000";
const output=process.env.QAMPUS_SMOKE_OUTPUT||"/tmp/qampus-smoke";
await mkdir(output,{recursive:true});
const credentials=process.env.QAMPUS_DEMO_CREDENTIALS?JSON.parse(await readFile(process.env.QAMPUS_DEMO_CREDENTIALS,"utf8")).fictional_demo_credentials:null;
assert.equal((await (await fetch(api+"/api/health")).json()).status,"healthy");
const browser=await chromium.launch({headless:true});
const problems=[];
async function visible(page,text){await page.getByText(text,{exact:true}).filter({visible:true}).first().waitFor({state:"visible",timeout:30000})}
async function tap(page,text){await page.getByText(text,{exact:true}).filter({visible:true}).first().click({timeout:30000})}
async function role(page,name){await page.goto(base,{waitUntil:"domcontentloaded"});await tap(page,"I am a "+name)}
async function screenshot(page,name){await page.screenshot({path:output+"/"+name+".png",fullPage:false})}
async function signIn(page,name,kind){
 if(!credentials)return;
 await page.getByPlaceholder("Demo "+kind+" username").fill(name);
 await page.getByPlaceholder("Generated demo password").fill(credentials[name]);
 await tap(page,"Sign in");
 await visible(page,"AUTHENTICATED "+kind.toUpperCase());
}
try{
 for(const viewport of [{width:1366,height:900},{width:390,height:844}]){
  const name=viewport.width>1000?"desktop":"mobile-web";
  const context=await browser.newContext({viewport});
  const page=await context.newPage();
  page.on("pageerror",e=>problems.push(name+": "+e.message));
  try{
   await page.goto(base,{waitUntil:"domcontentloaded"});
   await visible(page,"I am a Student");await screenshot(page,name+"-welcome");
   await tap(page,"I am a Student");await visible(page,"Beyond the classroom");assert.equal(await page.getByText("My demo profile",{exact:true}).filter({visible:true}).count(),0);
   await screenshot(page,name+"-student");
   await visible(page,"Your campus. Your future.");await page.getByRole("button",{name:"Find anything",exact:true}).click();await visible(page,"Find anything");await page.getByLabel("Search campus",{exact:true}).fill("LinkedIn");await visible(page,"JECRC Connect");await page.getByLabel("Search campus",{exact:true}).fill("B.Tech CSE fees");await tap(page,"Search university knowledge");await visible(page,"Evidence trail");await screenshot(page,name+"-intelligence");await page.getByRole("button",{name:"Back to home",exact:true}).click();
   await tap(page,"Campus Life");await page.getByRole("button",{name:"Read story Rhythm 2026: Beyond the beats",exact:true}).click();await visible(page,"QAMPUS EDITORIAL");await visible(page,"What comes next?");await screenshot(page,name+"-campus-film");await page.getByRole("button",{name:"Back to campus stories",exact:true}).click();await tap(page,"Photo stories");await page.getByRole("button",{name:"Read story Inside JU Makerspace",exact:true}).click();await visible(page,"Start your own project");await screenshot(page,name+"-photo-story");await page.getByRole("button",{name:"Back to campus stories",exact:true}).click();await tap(page,"Home");
   await tap(page,"Know your university");await tap(page,"People");await visible(page,"Shri Arpit Agrawal");await screenshot(page,name+"-university");await tap(page,"Home");
   await page.getByLabel("Profile and settings",{exact:true}).filter({visible:true}).first().click();await tap(page,"Enable sample learning data");await tap(page,"Home");await tap(page,"Academics");await tap(page,"Overview");await tap(page,"View sample learning record");await visible(page,"Khushi Jain Daga");await tap(page,"Submit demo project");await visible(page,"Pending mentor review");await tap(page,"Teacher preview");await page.getByPlaceholder("Enter demo feedback").fill("A clear interactive demonstration.");await tap(page,"Mark demo reviewed");await visible(page,"Demo mentor reviewed");await tap(page,"Parent preview");await visible(page,"My child's profile");await visible(page,"Demo feedback: A clear interactive demonstration.");assert.equal(await page.getByText("Submit demo project",{exact:true}).filter({visible:true}).count(),0);await screenshot(page,name+"-demo-parent");await tap(page,"Student preview");await tap(page,"Home");
   await tap(page,"Academics");await tap(page,"JU Calendar");await visible(page,"OFFICIAL CALENDAR · 2026–27");await screenshot(page,name+"-calendar");await tap(page,"Home");
   await tap(page,"Monthly skills");await visible(page,"Monthly skill plan");await page.getByLabel("Choose Python & programming",{exact:true}).click();await tap(page,"Start this monthly plan");await visible(page,"YOUR ACTIVE PLAN");await tap(page,"Record learning outcome");await page.getByPlaceholder("What did you actually learn or build? (20+ characters)").fill("I practiced variables and wrote a small loop.");await tap(page,"Complete this milestone");await visible(page,"1 of 4 outcomes completed");await screenshot(page,name+"-monthly");await tap(page,"Home");
   await tap(page,"Build projects");await visible(page,"Project Studio");await page.getByLabel("Explore Personal portfolio",{exact:true}).click();await visible(page,"EXPECTED DELIVERABLE");await screenshot(page,name+"-projects");await tap(page,"Home");
   await tap(page,"Workshops & meetings");await visible(page,"CodeAthon & Quizathon");await screenshot(page,name+"-workshops");await tap(page,"Home");
   await tap(page,"My planner");await visible(page,"Add a task");await page.getByPlaceholder("Task name").fill("Smoke test campus task");await page.getByPlaceholder("Due date YYYY-MM-DD (optional)").fill("2000-01-01");await tap(page,"Add task");await visible(page,"Smoke test campus task");await tap(page,"Home");await tap(page,"Academics");await tap(page,"Overview");await visible(page,"My academic agenda");await visible(page,"Smoke test campus task");await tap(page,"Home");
   await tap(page,"JECRC Connect");await visible(page,"Your campus. Your network.");await page.getByPlaceholder("Search leaders, clubs, startups, alumni...").fill("Dheemant");await visible(page,"Dheemant Agrawal Sir");await screenshot(page,name+"-connect");await tap(page,"Post studio");await page.getByPlaceholder("E.g. Built my first responsive website").fill("My first campus project");await page.getByPlaceholder("Describe what you learned, built or contributed.").fill("I created a responsive page and tested it on two screen sizes.");await page.getByPlaceholder("What will you do next?").fill("Improve keyboard navigation.");await page.getByPlaceholder("Public HTTPS project, certificate or post URL").fill("https://example.org/qampus-portfolio-"+name);await tap(page,"Review post");await visible(page,"LinkedIn post preview");await screenshot(page,name+"-post-preview");await tap(page,"Save evidence to portfolio · +30 XP");await visible(page,"My digital student portfolio");await screenshot(page,name+"-portfolio");await tap(page,"Passport");await visible(page,"Growth Passport");await visible(page,"Learning activity");await screenshot(page,name+"-passport");await tap(page,"Skills library");await visible(page,"Skills library");await tap(page,"Python & programming");await visible(page,"Learning milestones");await screenshot(page,name+"-skill-details");await tap(page,"Home");
   await tap(page,"Learn");await visible(page,"Learning studio");await tap(page,"Certificates");await visible(page,"Certificate courses");await page.getByLabel("View course CS50: Programming with Python",{exact:true}).click();await visible(page,"Certificate you can earn");await visible(page,"CS50 Certificate – Introduction to Programming with Python");await tap(page,"Save to my learning plan");await tap(page,"Back to course catalogue");await screenshot(page,name+"-certificates");await tap(page,"Overview");
   await tap(page,"Lectures & labs");await visible(page,"Lecture library");await page.getByRole("button",{name:"Open lecture Python programming",exact:true}).click();await page.locator('iframe[title="Introduction to Programming with Python"]').waitFor({state:"visible"});await tap(page,"Save lecture");await screenshot(page,name+"-lecture");await tap(page,"Back to lectures");await tap(page,"Overview");await tap(page,"My four-year journey");await visible(page,"Choose your direction");await tap(page,"AI & data");
   await tap(page,"Career launch");await visible(page,"SEMESTER 8");await screenshot(page,name+"-journey");
   await tap(page,"Overview");await tap(page,"Start practice");await visible(page,"Coding arena");await screenshot(page,name+"-coding");
   await tap(page,"Learning studio");await tap(page,"Overview");
   await tap(page,"Mentor & linked performance");
   if(credentials){
    await signIn(page,"student_demo","student");
    await tap(page,"Projects");
    await page.getByPlaceholder("Project title").fill("QAMPUS smoke test "+name);
    await page.getByPlaceholder("Your contribution, result and what you learned").fill("Built a demo workflow and recorded the reproducible result.");
    await page.getByPlaceholder("Public HTTPS evidence URL").fill("https://example.org/qampus-"+name);
    await tap(page,"Submit for mentor review");await visible(page,"AWAITING REVIEW");await screenshot(page,name+"-student-project");
    await tap(page,"Sign out");
   }
   await role(page,"Teacher");await visible(page,"Your teaching essentials");assert.equal(await page.getByText("Learn",{exact:true}).filter({visible:true}).count(),0);await screenshot(page,name+"-teacher");
   await tap(page,"Teaching workspace");await visible(page,"Teaching essentials");
   await tap(page,"Curriculum library");await visible(page,"Course library");await tap(page,"Teaching workspace");await visible(page,"Teaching essentials");
   await tap(page,"Document intelligence");await visible(page,"Review academic notices");await page.getByPlaceholder("Paste public university notice").fill("Submit the academic report by 2026-12-15.");await tap(page,"Analyze notice");await visible(page,"EXTRACTED ACTIONS · REVIEW");assert.equal(await page.getByText("Open personal planner",{exact:true}).count(),0);await tap(page,"Home");await tap(page,"Teaching workspace");
   await tap(page,"Assigned student progress");
   if(credentials){
    await signIn(page,"teacher_demo","teacher");await tap(page,"Projects");
    await tap(page,"Review this project");
    await page.getByPlaceholder("Specific feedback (10+ characters)").fill("The demo outcome is clear and reproducible.");
    await tap(page,"Mark reviewed · award 50 XP");await visible(page,"MENTOR REVIEWED");await screenshot(page,name+"-teacher-review");await tap(page,"Sign out");
   }
   await role(page,"Parent");await visible(page,"Your family essentials");assert.equal(await page.getByText("Growth",{exact:true}).filter({visible:true}).count(),0);await screenshot(page,name+"-parent");
   await tap(page,"Family workspace");await visible(page,"Plan and support");
   await tap(page,"Linked child progress");
   if(credentials){await signIn(page,"parent_demo","parent");await tap(page,"Projects");await visible(page,"MENTOR REVIEWED");assert.equal(await page.getByText("Submit for mentor review",{exact:true}).count(),0);assert.equal(await page.getByText("Review this project",{exact:true}).count(),0);await screenshot(page,name+"-parent-review")}
   console.log("PASS "+name+" role navigation and "+(credentials?"authenticated project lifecycle":"public learning journey"));
  }catch(e){await screenshot(page,name+"-failure").catch(()=>{});throw e}finally{await context.close()}
 }
 assert.deepEqual(problems,[],"Browser runtime errors");
}finally{await browser.close()}
