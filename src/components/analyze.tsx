"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Copy, FileSearch, ImagePlus, LockKeyhole, MessageSquare, Phone, ShieldCheck, Trash2 } from "lucide-react";
import { evidenceTypes, imageTypes, maxImage } from "../lib/evidence";
import { matchesImage } from "../lib/image";
import { redact } from "../lib/redact";
import type { Result } from "../lib/schema";
import { routine, scam } from "../lib/examples";
import { AnalysisResult } from "./result";
import { Card } from "./ui/card";

function readImage(file:File):Promise<string>{
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onerror=()=>reject(new Error("The file could not be read."));
  reader.onload=()=>resolve(String(reader.result).split(",")[1]??"");
  reader.readAsDataURL(file);
 });
}
export function AnalyzeWorkspace({demo}:{demo:boolean}){
 const [text,setText]=useState(demo?scam:"");
 const [type,setType]=useState<(typeof evidenceTypes)[number]>(demo?"Phone call":"WhatsApp");
 const [inputView,setInputView]=useState<"call"|"message"|"image">(demo?"call":"message");
 const [file,setFile]=useState<File|null>(null);
 const [preview,setPreview]=useState("");
 const [error,setError]=useState("");
 const [loading,setLoading]=useState(false);
 const [checkingImage,setCheckingImage]=useState(false);
 const [result,setResult]=useState<{body:Result;text:string;type:string}|null>(null);
 const [highlight,setHighlight]=useState("");
 const [copyStatus,setCopyStatus]=useState("");
 const lock=useRef(false);
 const imageRevision=useRef(0);
 const upload=useRef<HTMLInputElement>(null);
 const evidence=useRef<HTMLTextAreaElement>(null);
 const resultTarget=useRef<HTMLDivElement>(null);
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
 useEffect(()=>{
  if(result) resultTarget.current?.focus();
 },[result]);
 async function selectImage(pick?:File){
  if(!pick)return;
  setResult(null);
  const revision=++imageRevision.current;
  setFile(null);setPreview("");setCheckingImage(false);setError("");
  const format=imageTypes.find(value=>value===pick.type);
  if(!format||!pick.size||pick.size>maxImage){
   setError("Choose a PNG, JPEG or WebP image up to 3 MB.");
   if(upload.current)upload.current.value="";
   return;
  }
  setCheckingImage(true);
  try{
   const bytes=new Uint8Array(await pick.arrayBuffer());
   if(revision!==imageRevision.current)return;
   if(!matchesImage(bytes,format))throw new Error("Invalid image");
   setFile(pick);setPreview(URL.createObjectURL(pick));
  } catch {
   if(revision===imageRevision.current){
    setError("The file is not a valid PNG, JPEG or WebP image.");
    if(upload.current)upload.current.value="";
   }
  } finally {
   if(revision===imageRevision.current)setCheckingImage(false);
  }
 }
 function remove(){
  ++imageRevision.current;
  setCheckingImage(false);
  setFile(null);setPreview("");setError("");setResult(null);
  if(upload.current)upload.current.value="";
 }
 async function submit(event:FormEvent){
  event.preventDefault();
  if(lock.current||checkingImage)return;
  if(!text.trim()&&!file){setError("Enter suspicious text or attach an image.");evidence.current?.focus();return;}
  if(text.length>6000 || !evidenceTypes.includes(type)){setError("Select an evidence type and enter up to 6,000 characters.");return;}
  lock.current=true;setLoading(true);setError("");setResult(null);
  try{
   const image=file?{type:file.type,data:await readImage(file)}:undefined;
   const response=await fetch("/api/analyze",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type,text,image}),signal:AbortSignal.timeout(25000)});
   const body=await response.json().catch(()=>null);
   if(!response.ok) {
    setError(typeof body?.message==="string" && body.message.length<=180?body.message:"Analysis could not finish. Try again.");
    return;
   }
   const {responseSchema}=await import("../lib/schema");
   const parsed=responseSchema.safeParse(body);
   if(!parsed.success){setError("Analysis returned an unreadable result. Try again.");return;}
   const displayText=redact(text.trim());
   setHighlight([...parsed.data.claims,...parsed.data.manipulation].find(item=>item.evidenceKind==="TEXT_QUOTE"&&displayText.includes(item.evidence))?.evidence??"");
   setCopyStatus("");
   setResult({body:parsed.data,text:displayText,type});
  }catch(err){
   setError(err instanceof Error&&err.name==="TimeoutError"?"Analysis timed out. You can retry with the same evidence.":"Analysis could not finish. Try again.");
  }finally{lock.current=false;setLoading(false);}
 }
 const offset=result?.text && highlight?result.text.indexOf(highlight):-1;
 async function copyEvidence(submission:string){
  try{await navigator.clipboard.writeText(submission);setCopyStatus("Evidence copied.");}
  catch{setCopyStatus("Select the submitted text to copy it manually.");}
 }
 return <div className="workspace investigation">
  <div className="stack">
   {result?.text&&<Card className="submitted-evidence">
    <div className="submitted-evidence-heading"><FileSearch size={25}/><div><h2>{result.type==="Phone call"?"Call transcript":"Submitted evidence"}</h2><p>{result.type}</p></div></div>
    <p className="submitted-text">{offset>=0?<>{result.text.slice(0,offset)}<mark>{result.text.slice(offset,offset+highlight.length)}</mark>{result.text.slice(offset+highlight.length)}</>:result.text}</p>
    <div className="actions"><button type="button" className="btn secondary" onClick={()=>void copyEvidence(result.text)}><Copy size={16}/> Copy text</button><span aria-live="polite">{copyStatus}</span></div>
   </Card>}
   <Card className="evidence-card"><form className="stack" aria-label="Evidence submission" onSubmit={submit} onChange={()=>setResult(null)}>
   <div className="evidence-modes" role="group" aria-label="Evidence format">
    <button disabled={loading} type="button" aria-pressed={inputView==="call"} onClick={()=>{setInputView("call");setType("Phone call");evidence.current?.focus();}}><Phone size={18}/> Call transcript</button>
    <button disabled={loading} type="button" aria-pressed={inputView==="message"} onClick={()=>{setInputView("message");if(type==="Phone call")setType("WhatsApp");evidence.current?.focus();}}><MessageSquare size={18}/> Message / SMS</button>
    <button disabled={loading} type="button" aria-pressed={inputView==="image"} onClick={()=>{setInputView("image");upload.current?.focus();}}><ImagePlus size={18}/> Image</button>
   </div>
   <h2>Submit evidence</h2>
   <fieldset disabled={loading} className="stack">
    <div><label htmlFor="type">Evidence type</label><select id="type" value={type} onChange={event=>{const next=event.target.value as typeof type;setType(next);setInputView(next==="Phone call"?"call":"message");}}>{evidenceTypes.map(item=><option key={item}>{item}</option>)}</select></div>
    <div><div className="score"><label htmlFor="evidence">Message or description</label><span id="count">{text.length.toLocaleString()} / 6,000</span></div>
     <textarea id="evidence" ref={evidence} aria-describedby={error?"count privacy-note analysis-error":"count privacy-note"} maxLength={6000} rows={8} placeholder="Paste the message or describe what the caller asked you to do…" value={text} onChange={event=>{setText(event.target.value);setError("");}}/></div>
    <div className="actions">
     <button type="button" className="btn secondary compact" onClick={()=>{setInputView("call");setType("Phone call");setText(scam);setError("");setResult(null);}}>Digital arrest example</button>
     <button type="button" className="btn secondary compact" onClick={()=>{setInputView("message");setType("SMS");setText(routine);setError("");setResult(null);}}>Routine example</button>
    </div>
    <div className="upload"><ImagePlus size={22}/><div><label htmlFor="image">Attach an image (optional)</label><input ref={upload} id="image" type="file" accept={imageTypes.join(",")} onChange={event=>selectImage(event.target.files?.[0])}/><small>PNG, JPEG or WebP · up to 3 MB</small></div></div>
    {file&&preview&&<div className="preview">
     {/* eslint-disable-next-line @next/next/no-img-element -- The image is a local temporary object URL. */}
     <img src={preview} alt="Selected evidence preview"/>
     <button className="btn secondary compact" type="button" onClick={remove}><Trash2 size={15}/> Remove image</button>
    </div>}
   </fieldset>
   <p className="privacy" id="privacy-note"><LockKeyhole size={19}/> <span>Remove private details from text and images. Submitting can send your evidence to Gemini. <Link href="/resources#privacy">Read the privacy notice</Link>.</span></p>
   {error&&<p id="analysis-error" className="error" role="alert">{error}</p>}
   <div className="actions"><button className="btn primary" disabled={loading||checkingImage} type="submit">{loading?"Analyzing evidence…":checkingImage?"Checking image…":"Analyze evidence"} <ArrowRight size={17}/></button>
   <button className="btn secondary" disabled={loading} type="button" onClick={()=>{setInputView("message");setText("");setType("WhatsApp");remove();setError("");setResult(null);evidence.current?.focus();}}>New incident</button></div>
   </form></Card>
  </div>
  <div ref={resultTarget} tabIndex={-1} className="result-panel">
   {loading?<Card><div role="status" className="stack"><h2>Analyzing evidence…</h2><p>You can use Emergency Help while you wait.</p><div className="skeleton"/><div className="skeleton short"/></div></Card>:result?<AnalysisResult result={result.body} text={result.text} type={result.type} onFinding={setHighlight}/>:<div className="stack">
    <Card className="risk-result risk"><div><div className="label risk-label"><ShieldCheck size={20}/> Risk assessment</div><h2>Awaiting evidence</h2></div><p>Submit text or an image to assess the warning signs.</p></Card>
    <Card className="empty"><FileSearch size={30}/><h2>What we found</h2><p>Findings will show the phrases or image observations behind the assessment.</p><Link href="/safety-check">Take the quick Safety Check <ArrowRight size={16}/></Link></Card>
   </div>}
  </div>
 </div>;
}
