import { Simulation } from "../../components/simulation";
import Link from "next/link";
import { CircleCheck, Flag, Phone, PhoneOff, Search, Shield, ShieldCheck, TriangleAlert, UsersRound } from "lucide-react";
export const metadata={title:"Live Demo"};
export default function Page(){
 return <div className="demo-page">
  <section className="shell demo-hero">
   <div><h1>Unsure about a call<br/>or message?</h1><h2>Check it here. Stay safe.</h2>
    <p>BREAKCHAIN AI helps you spot digital fraud, understand the risk in simple words, and take the right action before you lose your money.</p>
    <ul className="demo-benefits">{["Plain guidance","Family support","India-ready help"].map(label=><li key={label}><CircleCheck size={22}/> {label}</li>)}</ul>
   </div>
   <div className="demo-phone" aria-label="Illustration of a fictional caller claiming to be police">
    <small>Fictional incoming call</small><span className="caller-avatar"><Shield size={42}/></span><strong>Police Department</strong>
    <span className="phone-controls" aria-hidden="true"><span><PhoneOff/></span><span><Phone/></span></span>
   </div>
   <aside className="demo-warning"><h2><TriangleAlert size={43}/> Likely a scam</h2><p>In this example, the caller claims to be from the police and tries to create fear and urgency. Keep your personal and bank details private.</p></aside>
  </section>
  <div className="demo-action-surface">
   <div className="shell">
    <section className="demo-quick"><div className="demo-quick-title"><span className="demo-square"><Search size={35}/></span><div><h2>Is this a scam?</h2><p>Check a suspicious call, message or link.</p></div></div>
     <a className="btn primary" href="#simulation"><ShieldCheck size={24}/> Stop and verify</a>
     <Link className="btn secondary" href="/emergency#trusted-person"><UsersRound size={24}/> Call my family</Link>
     <Link className="btn secondary" href="/emergency"><Flag size={24}/> Report this</Link>
    </section>
    <section className="demo-family"><div className="demo-quick-title"><span className="demo-square"><UsersRound size={35}/></span><div><h2>Family Rescue</h2><p>Help a loved one check a suspicious call or message.</p></div></div>
     <ul>{["Preview a ready-to-use safety message","Explain the risk in simple terms","Keep your family informed"].map(label=><li key={label}><CircleCheck size={18}/> {label}</li>)}</ul>
     <Link className="btn primary" href="/emergency#trusted-person">Help my family</Link>
    </section>
   </div>
  </div>
  <section className="shell page" id="simulation"><div className="page-heading"><h2>Interactive simulation</h2><p>Fictional incident · Educational walkthrough</p></div><Simulation/></section>
 </div>;
}
