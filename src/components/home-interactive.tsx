"use client";

import { useState } from "react";
import { Coins, Link2Off, Shield, ShieldCheck, TriangleAlert, UserRoundX } from "lucide-react";
import { stages } from "../lib/examples";

const cards = [
 { label: "Authority", detail: "Pretends to be police or CBI", icon: Shield },
 { label: "Fear", detail: "Creates panic", icon: TriangleAlert },
 { label: "Isolation", detail: "Tells you not to contact anyone", icon: UserRoundX },
 { label: "Payment", detail: "Pressures you to transfer money", icon: Coins },
];
const phrases = ["police officer", "under digital arrest", "Do not contact your family", "Transfer money for verification"];

export function HomeInteractive() {
 const [selected, setSelected] = useState<number | null>(null);
 const [interrupted, setInterrupted] = useState(false);
 const stage = selected === null ? null : stages[selected];
 const phrase = selected === null ? "" : phrases[selected];
 const offset = stage?.message.indexOf(phrase) ?? -1;

 return <section className="dispatch" aria-label="Fictional scam preview">
  <div className="chain-art">
   {cards.map(({label,detail,icon:Icon}, index)=><button type="button" className="art-tile" aria-pressed={!interrupted && selected===index} onClick={()=>{setSelected(index);setInterrupted(false);}} key={label}>
    <Icon aria-hidden="true"/><strong>{label}</strong><small>{detail}</small>
   </button>)}
   <button type="button" className="art-tile art-break" onClick={()=>setInterrupted(true)} aria-label="BREAKCHAIN — Break the chain" aria-pressed={interrupted}><strong>BREAKCHAIN</strong><Link2Off aria-hidden="true"/></button>
   <div className="art-tile art-safe"><ShieldCheck aria-hidden="true"/><strong>You stay<br/>in control</strong></div>
  </div>
  <div className="art-evidence" aria-live="polite">
   {interrupted?<><strong>Safe intervention</strong><p>End the call when safe and verify through an official number you find independently.</p></>:stage&&offset>=0?<><strong>Fictional call · {stage.tactic}</strong><p>{stage.message.slice(0,offset)}<mark>{phrase}</mark>{stage.message.slice(offset+phrase.length)}</p></>:null}
  </div>
 </section>;
}
