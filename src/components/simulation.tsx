"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, AudioLines, Unplug } from "lucide-react";
import { stages } from "../lib/examples";
import { guidance } from "../lib/knowledge";
import { Card } from "./ui/card";

export function Simulation(){
 const [stage,setStage]=useState(0);
 const [response,setResponse]=useState<"verify"|"pay"|null>(null);
 const shown=stages.slice(0,stage);
 const final=stage>stages.length;
 return <div className="workspace simulation">
  <Card><h2 className="inline"><AudioLines size={23}/> Incoming call</h2><p>Advance one step at a time to see how the pressure builds.</p>
   <ol className="simulation-stages" aria-label="Manipulation stages">
    {["Authority","Intimidation","Isolation","Payment"].map((label,index)=><li key={label} data-reached={stage>index} aria-current={stage===index+1?"step":undefined}>{label}</li>)}
   </ol>
   <div className="stack" role="log" aria-label="Fictional call transcript">
    {shown.map(item=><div className="chat" key={item.message}><strong>Fictional caller</strong><p>{item.message}</p></div>)}
    {final&&<div className="chat intervention"><strong className="inline"><Unplug size={20}/> BREAKCHAIN intervention</strong><p>Do not send money. End the call when safe and contact someone you trust.</p></div>}
   </div>
   <div className="actions controls">
    {!final&&<button className="btn primary" onClick={()=>setStage(stage+1)}>{stage===0?"Start fictional incident":stage===stages.length?"Show intervention":"Continue call"} <ArrowRight size={17}/></button>}
    {stage>0&&<button className="btn secondary" onClick={()=>{setStage(0);setResponse(null);}}>Restart simulation</button>}
   </div>
  </Card>
  <Card><h2>What to notice</h2><p>These teaching notes are prepared for the fictional scenario.</p>
   <div aria-live="polite">
    <ol className="bullets">{shown.map(item=>{const source=guidance.find(entry=>entry.id===item.guidance);return <li key={item.message}><strong>{item.tactic}</strong><p>{item.priority}</p>{source&&<><p>{source.guidance}</p><a href={source.url}>{source.title}</a></>}</li>;})}</ol>
   </div>
   {final&&<>
    <h3>How would you respond?</h3>
    <div className="actions controls">
     <button className="btn secondary" aria-pressed={response==="verify"} onClick={()=>setResponse("verify")}>End the call and verify</button>
     <button className="btn secondary" aria-pressed={response==="pay"} onClick={()=>setResponse("pay")}>Pay to resolve the case</button>
    </div>
    {response&&<p role="status">{response==="verify"?"Independent verification gives you time and a trusted contact.":"Paying an unverified recipient can put your money at risk. End the call when safe and verify independently."}</p>}
    <div className="actions"><Link className="btn primary" href="/analyze?example=demo">Analyze fictional incident</Link><Link className="btn secondary" href="/analyze">Analyze custom evidence</Link></div>
   </>}
  </Card>
 </div>;
}
