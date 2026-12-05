import assert from "node:assert/strict";
if(!process.env.GEMINI_API_KEY){
 console.error("GEMINI_API_KEY is absent. Configure .env.local or your shell.");
 process.exit(1);
}
const { analyze, defaults } = await import("../src/lib/provider.ts");
const { scam } = await import("../src/lib/examples.ts");
const models=[process.env.GEMINI_PRIMARY_MODEL??defaults[0],process.env.GEMINI_BACKUP_MODEL??defaults[1]];
for(const model of models){
 let status;
 const result=await analyze({type:"Phone call",text:scam},{key:process.env.GEMINI_API_KEY,primary:model,backup:model,timeout:12000,fetcher:async(url,options)=>{
  const response=await fetch(url,options);
  status=response.status;
  return response;
 }});
 const pass=result.meta.analysisMode==="AI_PRIMARY"&&result.meta.model===model&&status===200;
 console.log(model,"HTTP",status??"unavailable",pass?"PASS":"FAIL");
 if(!pass)process.exitCode=1;
 else assert.equal(result.riskLevel,"CRITICAL");
}
