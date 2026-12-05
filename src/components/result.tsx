import Link from "next/link";
import { ShieldAlert, ShieldCheck, ArrowUpRight, Fingerprint } from "lucide-react";
import type { Result } from "../lib/schema";
import { dimensions } from "../lib/evidence";
import { guidance } from "../lib/knowledge";
import { Card } from "./ui/card";
import { Family } from "./family";
import { EvidenceChain, tacticNames } from "./chain";

const riskLabels={CRITICAL:"Critical risk",HIGH:"High risk",CAUTION:"Use caution",LOW_OBSERVED_RISK:"Low observed risk",INSUFFICIENT_INFORMATION:"Insufficient information"};
const modes={AI_PRIMARY:"Gemini · Primary model",AI_BACKUP:"Gemini · Backup model",RULE_BASED:"Rule-based analysis",INSUFFICIENT_INFORMATION:"Image analysis unavailable"};
const severity=["Not detected","Weak evidence","Moderate evidence","Strong evidence","Severe evidence"];
const statusLabels={CONTRADICTED_BY_GUIDANCE:"Contradicted by official guidance",CONSISTENT_WITH_GUIDANCE:"Consistent with guidance",SUSPICIOUS_BUT_UNVERIFIED:"Suspicious · Unverified",INSUFFICIENT_EVIDENCE:"Insufficient evidence"};
export function AnalysisResult({result,text,type,onFinding}:{result:Result;text:string;type:string;onFinding:(quote:string)=>void}){
 return <div className="stack">
  <Card className={`risk risk-result ${result.riskLevel==="CRITICAL"||result.riskLevel==="HIGH"?"urgent":""}`}>
   <div><div className="label risk-label"><ShieldAlert size={23}/> Risk assessment</div><h2>{riskLabels[result.riskLevel]}</h2></div>
   <div><p>{result.summary}</p><p className="mode">{modes[result.meta.analysisMode]}{result.meta.model?" · "+result.meta.model:""}</p></div>
  </Card>
  <EvidenceChain result={result} text={text} type={type} onFinding={onFinding}/>
  <Card className="next-steps"><h2 className="inline"><ShieldCheck size={25}/> Intervention: What you should do now</h2><h3>{result.immediateAction}</h3>
   <ol className="bullets">{result.recommendedActions.map(action=><li key={action}>{action}</li>)}</ol>
   <Link className="btn secondary" href="/emergency">Get immediate help <ArrowUpRight size={16}/></Link>
  </Card>
  <Card><h2>Claim-to-Reality</h2>
   {result.claims.length===0?<p>No supported claims could be extracted from this submission.</p>:<div className="stack">{result.claims.map((claim,index)=><article className="claim" key={index}>
    <div className="label">{statusLabels[claim.status]}</div><h3>{claim.claim}</h3>
    <p className="observation">{claim.evidenceKind==="TEXT_QUOTE"?"Submitted text":"AI image observation"}</p>
    <blockquote>{claim.evidence}</blockquote><p>{claim.explanation}</p>
    {claim.sourceIds.map(id=>{const source=guidance.find(item=>item.id===id);return source?<div className="source" key={id}><strong>{source.organization}</strong><p>{source.guidance}</p><a href={source.url}>{source.title} <ArrowUpRight size={15}/></a></div>:null;})}
    <p><strong>Next step</strong> · {claim.recommendedAction}</p>
   </article>)}</div>}
  </Card>
  <Card><h2 className="inline"><Fingerprint size={22}/> Manipulation Fingerprint</h2><p>Evidence strength on a 0–4 scale.</p>
   <div className="tactics">{dimensions.map(type=>{
    const item=result.manipulation.find(entry=>entry.type===type);
    return <div key={type} className="tactic">
      <div className="score"><strong>{tacticNames[type]}</strong><span>{item?.severity??0}/4 · {severity[item?.severity??0]}</span></div>
      <div className="meter" aria-hidden="true">{[1,2,3,4].map(step=><i className={step<=(item?.severity??0)?"filled":""} key={step}/>)}</div>
      {item&&<details><summary>Review evidence</summary><blockquote>{item.evidence}</blockquote><p>{item.explanation}</p></details>}
    </div>;
   })}</div>
  </Card>
  <Card><h2>What remains uncertain</h2>{[...result.uncertainties,...result.limitations].map(item=><p key={item}>{item}</p>)}
  </Card>
  <Family result={result}/>
 </div>;
}
