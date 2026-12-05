"use client";

import { useRef, useSyncExternalStore, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, ArrowUpRight, House, Link2, Menu, Moon, Phone, Play, Search, ShieldCheck, Sun, UsersRound } from "lucide-react";

export function Mark() {
 return <Link2 aria-hidden="true" className="brand-mark" strokeWidth={2.8}/>;
}
const routes=[
 {url:"/",label:"Home",icon:House},
 {url:"/analyze",label:"Analyze",sidebar:"Scam X-Ray",icon:Search},
 {url:"/safety-check",label:"Safety Check",icon:ShieldCheck},
 {url:"/demo",label:"Live Demo",sidebar:"Scam Simulation",icon:Play},
 {url:"/emergency#trusted-person",label:"Family Rescue",icon:UsersRound},
 {url:"/resources",label:"Resources",icon:Activity},
];
const subscribe=(notify:()=>void)=>{window.addEventListener("breakchain-theme",notify);return()=>window.removeEventListener("breakchain-theme",notify);};
export function Header(){
 const path=usePathname();
 const sidebar=path==="/analyze";
 const light=useSyncExternalStore(subscribe,()=>document.documentElement.dataset.theme==="light" || (!document.documentElement.dataset.theme && sidebar),()=>sidebar);
 const [open,setOpen]=useState(false);
 const menu=useRef<HTMLButtonElement>(null);
 function toggle(){
  const theme=light?"dark":"light";
  document.documentElement.dataset.theme=theme;
  try{localStorage.setItem("breakchain-theme",theme);}catch{}
  window.dispatchEvent(new Event("breakchain-theme"));
 }
 return <header className={`header ${sidebar?"header-sidebar":""} ${path==="/"?"header-home":""} ${path==="/demo"?"header-demo":""}`} onKeyDown={event=>{if(event.key==="Escape"&&open){setOpen(false);menu.current?.focus();}}}><div className="shell nav-inner">
  <Link href="/" className="brand" onClick={()=>setOpen(false)}><Mark/><span>BREAKCHAIN <b>AI</b>{sidebar&&<small>Fraud Intervention Platform</small>}</span></Link>
  <nav id="main-navigation" aria-label="Main navigation" className={open?"open":""}>
   {routes.map(({url,label,sidebar:sidebarLabel,icon:Icon})=><Link href={url} key={url} aria-current={path===url?"page":undefined} onClick={()=>setOpen(false)}><Icon size={22}/>{sidebar?sidebarLabel??label:label}</Link>)}
  </nav>
  <div className="nav-actions">
   <button className="icon-button" type="button" aria-label={light?"Switch to dark theme":"Switch to light theme"} onClick={toggle}>{light?<Moon size={19}/>:<Sun size={19}/>}</button>
   <Link href="/emergency" className="btn emergency-nav" onClick={()=>setOpen(false)}>Emergency Help {sidebar?<Phone size={17}/>:<ArrowUpRight size={15}/>}</Link>
   <button ref={menu} className="icon-button menu-button" aria-label="Toggle navigation" aria-expanded={open} aria-controls="main-navigation" onClick={()=>{setOpen(!open);if(!open)requestAnimationFrame(()=>document.querySelector<HTMLAnchorElement>("#main-navigation a")?.focus());}}><Menu size={21}/></button>
  </div>
 </div></header>;
}
