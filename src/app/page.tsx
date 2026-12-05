import Link from "next/link";
import { ArrowUpRight, Layers, Play, ShieldCheck, UsersRound, Zap } from "lucide-react";
import { HomeInteractive } from "../components/home-interactive";

const features = [
 { title: "Detect", detail: "Spot manipulation tactics", href: "/analyze", icon: Zap },
 { title: "Understand", detail: "See how the scam works", href: "/demo", icon: Layers },
 { title: "Intervene", detail: "Get clear, safe actions", href: "/safety-check", icon: ShieldCheck },
 { title: "Protect", detail: "Yourself and your family", href: "/emergency#trusted-person", icon: UsersRound },
];

export default function Home() {
 return <div className="home-page">
  <section className="shell hero">
   <div className="hero-intro">
    <p className="eyeline hero-eyeline">AI-powered fraud intervention</p>
    <h1>Stop the scam.<br/>Before it <em>controls you.</em></h1>
    <p className="hero-copy">Detect psychological manipulation, uncover the scam sequence and take the right action before you lose your money.</p>
    <div className="actions hero-actions">
     <Link className="btn primary" href="/analyze">Analyze a threat <ArrowUpRight size={22}/></Link>
     <Link className="demo-link" href="/demo"><span className="play-ring"><Play size={19} fill="currentColor"/></span><span>See it in action<small>Interactive demo</small></span></Link>
    </div>
   </div>
   <HomeInteractive/>
  </section>
  <div className="home-feature-band">
   <nav className="shell home-features" aria-label="Explore BREAKCHAIN">
    {features.map(({title, detail, href, icon:Icon})=><Link href={href} key={title}><Icon size={38}/><span><strong>{title}</strong><small>{detail}</small></span></Link>)}
   </nav>
  </div>
 </div>;
}
