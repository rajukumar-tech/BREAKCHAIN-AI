"use client";

import { useState } from "react";
import { Copy, Share2 } from "lucide-react";
import { Card } from "./ui/card";
import type { Result } from "../lib/schema";

const signs={AUTHORITY:"a claimed official role",FEAR:"threats",URGENCY:"time pressure",FINANCIAL:"a money demand",ISOLATION:"attempts to isolate me",SECRECY:"a secrecy demand"};
export function Family({result}:{result?:Result}){
 const [visible,setVisible]=useState(false);
 const [status,setStatus]=useState("");
 const [draft,setDraft]=useState<string|null>(null);
 const observed=result?.manipulation.map(item=>signs[item.type])??[];
 const template=`I received a communication that I want help checking.${observed.length?" Possible warning signs include "+observed.join(", ")+".":""} Please contact me using my usual phone number and help me verify the request before I pay or share any information.`;
 const message=draft??template;
 async function copy(){
  try{await navigator.clipboard.writeText(message);setStatus("Message copied.");}
  catch{setStatus("Select the preview text to copy it manually.");}
 }
 async function share(){
  try{
   if(!navigator.share){setStatus("Sharing is unavailable on this device. Use Copy message.");return;}
   await navigator.share({text:message});setStatus("Message passed to your selected app.");
  }catch(error){if(!(error instanceof DOMException && error.name==="AbortError"))setStatus("Sharing failed. You can copy the message instead.");}
 }
 return <Card id="trusted-person"><h2>Family Rescue</h2><p>Ask someone you trust to help you check what happened. The message contains a general summary.</p>
  <button className="btn secondary" onClick={()=>{setVisible(!visible);setStatus("");}} aria-expanded={visible}>{visible?"Hide trusted-person message":"Preview trusted-person message"}</button>
 {visible&&<><label htmlFor="family-message">Message preview</label><textarea id="family-message" aria-describedby="family-guidance" value={message} onChange={event=>{setDraft(event.target.value);setStatus("");}} rows={4} maxLength={1000}/>
   <p id="family-guidance">Edit before sharing. Leave out account details, screenshots, and security codes.</p>
   <div className="actions"><button disabled={!message.trim()} className="btn primary" onClick={copy}><Copy size={17}/> Copy message</button><button disabled={!message.trim()} className="btn secondary" onClick={share}><Share2 size={17}/> Share</button></div><p role="status">{status}</p>
  </>}
 </Card>;
}
