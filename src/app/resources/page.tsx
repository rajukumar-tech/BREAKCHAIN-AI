import { ArrowUpRight } from "lucide-react";
import { guidance } from "../../lib/knowledge";
import { Card } from "../../components/ui/card";
export const metadata={title:"Official Resources"};
export default function Page(){
 return <div className="shell page"><div className="page-heading"><h1>Official Resources</h1><p>Indian fraud guidance and reporting channels.</p></div>
  <div className="resource-list">
   {guidance.map(source=><Card key={source.id}><div className="label">{source.organization}</div><h2>{source.title}</h2><p>{source.guidance}</p><a href={source.url}>Read official guidance <ArrowUpRight size={16}/></a></Card>)}
   <Card><h2>Report cybercrime</h2><p>Call 1930 for suspected financial cybercrime, or use the national reporting portal.</p><a href="https://cybercrime.gov.in/">National Cyber Crime Reporting Portal <ArrowUpRight size={16}/></a></Card>
   <Card><h2>Physical emergencies</h2><p>Call 112 for immediate physical danger in India.</p><a href="https://mha.gov.in/files/inline-documents/GuidelinesERSS20_03112026.pdf#page=4">Emergency Response Support System <ArrowUpRight size={16}/></a></Card>
  </div>
  <div className="stack section"><Card id="privacy"><h2>Privacy</h2><p>BREAKCHAIN holds evidence in temporary page and request state. When configured, the server sends submitted evidence to Google Gemini for processing. Google’s handling depends on its <a href="https://ai.google.dev/gemini-api/terms">applicable terms</a> and configuration.</p><p>Remove personal details from text and images before submitting. Text redaction covers common labeled patterns and may miss sensitive information. Images are sent as selected.</p></Card>
  <Card id="limitations"><h2>AI limitations</h2><p>Use results as decision support. Analysis cannot authenticate a caller or warrant, guarantee legitimacy, or act on your behalf. The risk labels describe warning signs in the evidence. The rules engine reviews text when Gemini is unavailable.</p></Card></div>
 </div>;
}
