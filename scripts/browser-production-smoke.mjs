import assert from "node:assert/strict";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "@playwright/test";
import { defaults } from "../src/lib/provider.ts";
import { responseSchema } from "../src/lib/schema.ts";
import { scam } from "../src/lib/examples.ts";

const live=process.argv.includes("--live");
if(live && !process.env.GEMINI_API_KEY)throw new Error("The live smoke requires GEMINI_API_KEY.");
const port=process.env.BREAKCHAIN_SMOKE_PORT??"3180";
if(!/^\d{4,5}$/.test(port))throw new Error("Set BREAKCHAIN_SMOKE_PORT to a local TCP port.");
const baseURL=`http://127.0.0.1:${port}`;
const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","--hostname","0.0.0.0"],{
 stdio:"ignore",
 env:{...process.env,PORT:port,GEMINI_API_KEY:live?process.env.GEMINI_API_KEY:"",BREAKCHAIN_PUBLIC_ORIGIN:""}
});
const closed=once(server,"exit");
let browser;
try{
 let health;
 for(let attempt=0;attempt<40 && server.exitCode===null;attempt++){
  try{
   const response=await fetch(baseURL+"/api/health",{signal:AbortSignal.timeout(500)});
   if(response.ok){health=await response.json();break;}
  }catch{
   // Wait for the local production server to start.
  }
  await delay(250);
 }
 assert.equal(health?.geminiConfigured,live,"Unexpected production server or Gemini configuration.");
 assert.equal(server.exitCode,null,"The production server did not stay up.");
 browser=await chromium.launch();
 const page=await browser.newPage({baseURL,viewport:{width:1440,height:900}});
 const errors=[];
 page.on("pageerror",()=>errors.push("Page error"));
 page.on("console",message=>{if(message.type()==="error")errors.push("Console error");});
 for(const route of ["/","/analyze","/safety-check","/demo","/emergency","/resources"]){
  assert((await page.goto(route)).ok());
  await page.getByRole("heading",{level:1}).waitFor();
 }
 async function analyze(){
  const pending=page.waitForResponse(response=>response.url()===baseURL+"/api/analyze" && response.request().method()==="POST");
  const start=performance.now();
  await page.getByRole("button",{name:"Analyze evidence"}).click();
  const response=await pending;
  assert.equal(response.status(),200);
  assert.equal(response.headers()["cache-control"],"no-store");
  const result=responseSchema.parse(await response.json());
  return {result,elapsed:Math.round(performance.now()-start)};
 }
 const samples=[];
 for(let sample=0;sample<(live?1:5);sample++){
  await page.goto("/analyze?example=demo");
  const {result,elapsed}=await analyze();
  assert.equal(result.riskLevel,"CRITICAL");
  await page.getByRole("heading",{name:"Critical risk"}).waitFor();
  if(live){
   const models={
    AI_PRIMARY:process.env.GEMINI_PRIMARY_MODEL??defaults[0],
    AI_BACKUP:process.env.GEMINI_BACKUP_MODEL??defaults[1]
   };
   assert(result.meta.analysisMode in models,`Expected Gemini, received ${result.meta.analysisMode}.`);
   assert.equal(result.meta.model,models[result.meta.analysisMode]);
   await page.getByText(/Gemini · (Primary|Backup) model/).waitFor();
   console.log(`Live browser analysis used ${result.meta.analysisMode} (${result.meta.model}).`);
  }else{
   assert.equal(result.meta.analysisMode,"RULE_BASED");
   await page.getByText("Rule-based analysis",{exact:true}).waitFor();
  }
  await page.getByRole("button",{name:/Financial pressure.*Show evidence/}).click();
  assert((await page.locator(".submitted-text mark").textContent())?.includes("Transfer money"));
  samples.push(elapsed);
 }
 assert.deepEqual(errors,[]);
 console.log(`Production browser smoke passed on six routes. Submit-to-response-body timings (ms): ${samples.join(", ")}.`);
 if(!live){
  const timings=[];
  for(let index=0;index<5;index++){
   const start=performance.now();
   const response=await fetch(baseURL+"/api/analyze",{
    method:"POST",headers:{"content-type":"application/json"},
    body:JSON.stringify({type:"Phone call",text:scam})
   });
   assert.equal(response.status,200);
   assert.equal(responseSchema.parse(await response.json()).meta.analysisMode,"RULE_BASED");
   timings.push(Math.round(performance.now()-start));
  }
  console.log(`Direct local API response timings (ms): ${timings.join(", ")}.`);
 }
}finally{
 try{await browser?.close();}
 finally{
  if(server.exitCode===null && server.signalCode===null)server.kill();
  await closed;
 }
}
