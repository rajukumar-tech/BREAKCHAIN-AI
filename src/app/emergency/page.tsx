import { PhoneCall, TriangleAlert } from "lucide-react";
import { Family } from "../../components/family";
import { Card } from "../../components/ui/card";
export const metadata={title:"Emergency Help"};
const steps=["Do not transfer money or share an OTP, PIN or password.","End the suspicious call or conversation when safe.","Call someone you trust using a number you already know.","Verify the claim using contact details you obtain independently from an official source.","Save relevant messages, receipts and screenshots if you can do so safely.","Report suspected financial cybercrime using the official options below."];
export default function Page(){
 return <div className="shell page narrow"><div className="page-heading"><h1>Emergency Help</h1><p>Take these steps if someone is threatening or pressuring you.</p></div><div className="stack">
  <Card className="risk urgent"><h2 className="inline"><TriangleAlert size={25}/> In immediate physical danger?</h2><p>Call India’s national emergency number when you can safely do so.</p><a className="btn danger-button" href="tel:112"><PhoneCall size={20}/> Call 112</a></Card>
  <Card><h2>What to do right now</h2><ol className="step-list">{steps.map(step=><li key={step}>{step}</li>)}</ol></Card>
  <Card><h2>Already sent money?</h2><p>Contact your bank or payment provider immediately using its official number. Then report the suspected fraud.</p><div className="actions"><a className="btn primary" href="tel:1930"><PhoneCall size={18}/> Call 1930</a><a className="btn secondary" href="https://cybercrime.gov.in/">National Cyber Crime Reporting Portal</a></div></Card>
  <Card><h2>Shared a password, PIN or OTP?</h2><p>Contact the affected bank or service immediately through its official app or number. From a device you trust, change exposed passwords and review recent activity. Ask your bank about securing affected cards or accounts.</p></Card>
  <Family/>
 </div></div>;
}
