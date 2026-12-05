import { SafetyCheck } from "../../components/safety";
export const metadata={title:"Safety Check"};
export default function Page(){return <div className="safety-page"><div className="shell page">
 <div className="page-heading"><p className="eyeline">Safety Check</p><h1>Pre-Payment Safety Check</h1><p>Answer seven quick questions before you pay or share information.</p></div>
 <SafetyCheck/>
</div></div>;}
