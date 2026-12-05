"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Coins, LockKeyhole, ShieldCheck, TriangleAlert, UsersRound } from "lucide-react";
import { assessSafety, questions, type Answer } from "../lib/safety";
import { Card } from "./ui/card";
import { Family } from "./family";
const options:Answer[]=["Yes","No","Not sure"];
const topics=[
 { title:"Intimidation", detail:"Threats of arrest", icon:TriangleAlert },
 { title:"Payment", detail:"Demands for money", icon:Coins },
 { title:"Isolation", detail:"Secrecy and isolation", icon:UsersRound },
 { title:"Verification", detail:"Credentials and access", icon:LockKeyhole },
];
const topicByQuestion=[0,1,2,2,3,3,3];

export function SafetyCheck(){
 const [answers,setAnswers]=useState<(Answer|undefined)[]>([]);
 const [step,setStep]=useState(0);
 const [submitted,setSubmitted]=useState(false);
 const question=useRef<HTMLHeadingElement>(null);
 const feedback=useRef<HTMLDivElement>(null);
 const last=step===questions.length-1;
 const result=submitted?assessSafety(answers):null;
 const topic=topics[topicByQuestion[step]];
 const TopicIcon=topic.icon;
 const focusQuestion=()=>requestAnimationFrame(()=>question.current?.focus());
 return <div className="safety-workspace">
  <div className="stack">
  <Card className="guided-check">
   <h2>Warning signs to check</h2>
   <ol className="safety-topics" aria-label="Safety Check topics">
    {topics.map(({title,detail,icon:Icon},index)=><li key={title} aria-current={topicByQuestion[step]===index?"step":undefined}><div><Icon size={28}/><strong>{title}</strong><small>{detail}</small></div></li>)}
   </ol>
   <form onSubmit={event=>{
    event.preventDefault();
    const answer=options.find(option=>option===new FormData(event.currentTarget).get("answer"));
    if(!answer)return;
    setAnswers(current=>{const next=[...current];next[step]=answer;return next;});
    if(last){setSubmitted(true);requestAnimationFrame(()=>feedback.current?.focus());}
    else{setStep(step+1);focusQuestion();}
   }} onReset={()=>{setAnswers([]);setStep(0);setSubmitted(false);focusQuestion();}}>
    <label htmlFor="check-progress">Question {step+1} of {questions.length}</label>
    <progress id="check-progress" value={step+1} max={questions.length}/>
    <h2 id="question-text" ref={question} tabIndex={-1}>{questions[step]}</h2>
    <fieldset className="guided-options" aria-labelledby="question-text">
     {options.map(answer=><label className="option" key={answer}><input required name="answer" value={answer} type="radio" checked={answers[step]===answer} onChange={()=>{
      setAnswers(old=>{const next=[...old];next[step]=answer;return next;});setSubmitted(false);
     }}/>{answer}</label>)}
    </fieldset>
    <div className="actions">
     {step>0&&<button className="btn secondary" type="button" onClick={()=>{setSubmitted(false);setStep(step-1);focusQuestion();}}><ArrowLeft size={16}/> Back</button>}
     <button className="btn primary" type="submit">{last?"Review my answers":"Next question"} <ArrowRight size={17}/></button>
     <button className="btn secondary" type="reset">Reset answers</button>
    </div>
   </form>
  </Card>
  {result&&<div ref={feedback} tabIndex={-1} className="stack"><Card className={answers.includes("Yes")?"risk urgent":"risk"}><h2>{result.title}</h2><p>{result.text}</p><Link className="btn secondary" href="/emergency">Emergency steps and reporting</Link></Card><Family/></div>}
  </div>
  <aside className="card safety-guidance">
   <p className="eyeline">Current topic</p>
   <h2 className="inline"><TopicIcon size={27}/> {topic.title}</h2>
   <p>{topic.detail}</p>
   <div className="safety-advice">
   <h2 className="inline"><ShieldCheck size={27}/> Take time to verify</h2>
   <ul><li>Pause before paying or sharing private details.</li><li>Look up the organization’s contact details yourself.</li><li>Ask someone you trust to help you check.</li></ul>
   <Link href="/emergency" className="btn danger-button">Emergency Help <ArrowRight size={16}/></Link>
   </div>
  </aside>
 </div>;
}
