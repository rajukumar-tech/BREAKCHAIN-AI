"use client";

import { useState } from "react";
import { ArrowRight, CreditCard, Shield, Timer, TriangleAlert, Unplug, UsersRound, LockKeyhole } from "lucide-react";
import type { Result } from "../lib/schema";

export const tacticNames={AUTHORITY:"Authority impersonation",FEAR:"Fear and intimidation",URGENCY:"Urgency",FINANCIAL:"Financial pressure",ISOLATION:"Isolation",SECRECY:"Secrecy"};
const tacticIcons={AUTHORITY:Shield,FEAR:TriangleAlert,URGENCY:Timer,FINANCIAL:CreditCard,ISOLATION:UsersRound,SECRECY:LockKeyhole};
type EvidenceItem={evidence:string;evidenceKind:"TEXT_QUOTE"|"IMAGE_OBSERVATION"};
type Tactic=Result["manipulation"][number];
const actionSources: Record<string,string> = {
 "mha-coercion":"If you transfer money to an unverified recipient, you could lose those funds.",
 "rbi-otp":"Sharing a credential could allow someone else to access an account or authorize a transaction.",
 "rbi-remote":"Granting remote access could expose sensitive information or allow actions on your device."
};

export function EvidenceChain({result,text,type,onFinding}:{result:Result;text:string;type:string;onFinding:(quote:string)=>void}){
 const [selected,setSelected]=useState(0);
 const [selectedTactic,setSelectedTactic]=useState<Tactic["type"]>();
 const [phase,setPhase]=useState(1);
 const aligned=(item:EvidenceItem)=>item.evidenceKind==="IMAGE_OBSERVATION"||text.includes(item.evidence);
 const observations=[...new Map([...result.claims,...result.manipulation].filter(aligned).map(item=>[item.evidenceKind+item.evidence,item])).values()];
 const current=observations[selected];
 if(!current) return <section className="chain-panel"><h2>Fraud chain</h2><p>There is insufficient linked evidence to map how this communication might lead to harm.</p></section>;
 const same=(item:EvidenceItem)=>item.evidence===current.evidence&&item.evidenceKind===current.evidenceKind;
 const tactics=result.manipulation.filter(same).map(item=>tacticNames[item.type]);
 const activeTactic=result.manipulation.find(item=>same(item) && (!selectedTactic || selectedTactic===item.type));
 const demand=result.claims.find(claim=>same(claim)&&claim.sourceIds.some(id=>id in actionSources));
 const financial=result.manipulation.some(item=>same(item)&&item.type==="FINANCIAL");
 const source=demand?.sourceIds.find(id=>id in actionSources);
 const confirmedAction=demand?.claim??(financial?"Request to transfer money":undefined);
 const nodes=[
  {label:"Entry point",detail:type},
  {label:"Observed evidence",detail:current.evidence},
  ...(tactics.length?[{label:"Inferred tactic",detail:tactics.join(" · ")}]:[]),
  ...(confirmedAction?[{label:"Requested action",detail:confirmedAction}]:[]),
  ...(source||financial?[{label:"Potential consequence",detail:source?actionSources[source]:actionSources["mha-coercion"]}]:[]),
  {label:"Intervention",detail:result.immediateAction}
 ];
 const chosen=Math.min(phase,nodes.length-1);
 const start=current.evidenceKind==="TEXT_QUOTE"?text.indexOf(current.evidence):-1;
 function choose(index:number,tactic?:Tactic["type"]){
  setSelected(index);
  setSelectedTactic(tactic);
  setPhase(1);
  const observation=observations[index];
  onFinding(observation?.evidenceKind==="TEXT_QUOTE"?observation.evidence:"");
 }
 return <section className="chain-panel" aria-labelledby="chain-heading">
  <h2>What we found</h2><p>Evidence from your submission and the manipulation tactics it suggests.</p>
  <div className="findings">{result.manipulation.filter(aligned).map(item=>{
   const Icon=tacticIcons[item.type];
   const index=observations.findIndex(observation=>observation.evidenceKind===item.evidenceKind && observation.evidence===item.evidence);
   return <button type="button" key={item.type} className="finding" aria-pressed={item===activeTactic} onClick={()=>choose(index,item.type)}>
    <Icon size={24}/><span><strong>{tacticNames[item.type]}</strong><small>{item.explanation}</small></span><span className="finding-action">Show evidence <ArrowRight size={15}/></span>
   </button>;
  })}</div>
  <div className="score"><h3 id="chain-heading">Fraud chain</h3><label className="chain-select">Finding <select value={selected} onChange={event=>choose(Number(event.target.value))}>
   {observations.map((item,index)=><option key={item.evidenceKind+item.evidence} value={index}>{index+1}. {item.evidence.slice(0,70)}</option>)}
  </select></label></div>
  <ol className="chain-nodes" aria-label="Fraud chain stages">{nodes.map((node,index)=><li key={node.label}>
   <button type="button" aria-pressed={chosen===index} className={node.label==="Intervention"?"break-node":""} onClick={()=>setPhase(index)}>
    {node.label==="Intervention"?<Unplug size={16}/>:<span className="node-square" aria-hidden="true"/>}{node.label}
   </button>{index<nodes.length-1&&<ArrowRight size={13} aria-hidden="true"/>}
  </li>)}</ol>
  <div className="chain-detail" role="status"><strong>{nodes[chosen].label}</strong><p>{nodes[chosen].detail}</p></div>
  {chosen===1&&<p className="finding-explanation">{activeTactic?.explanation??current.explanation}</p>}
  {start>=0?<div className="transcript"><h3>Submitted message</h3><p>{text.slice(0,start)}<mark>{text.slice(start,start+current.evidence.length)}</mark>{text.slice(start+current.evidence.length)}</p></div>:<p>Model observation from the submitted image.</p>}
 </section>;
}
