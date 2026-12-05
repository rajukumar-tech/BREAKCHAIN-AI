import { AnalyzeWorkspace } from "../../components/analyze";
export const metadata={title:"Scam X-Ray"};
export default async function Page({searchParams}:{searchParams:Promise<{example?:string|string[]}>}){
 const demo=(await searchParams).example==="demo";
 return <div className="shell page analyze-page"><div className="page-heading"><p className="eyeline">Scam X-Ray</p><h1>Analyze a suspicious call or message</h1><p>{demo?"Fictional incident loaded. Submit it to run the analysis.":"Detect manipulation, see the evidence and get clear next steps."}</p></div><AnalyzeWorkspace demo={demo}/></div>;
}
