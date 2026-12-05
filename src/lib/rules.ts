import type { Analysis, Evidence } from "./schema.ts";
export { redact } from "./redact.ts";

export const pause = "Do not transfer money or share credentials. End the interaction when safe and verify independently.";
export const verify = "Verify the request through an official contact you obtained independently.";
export const uncertainties = ["The sender’s identity and the underlying allegation remain unverified."];
export const limitations = ["This analysis cannot authenticate people or documents or guarantee legitimacy."];
const textQuote = "TEXT_QUOTE" as const;
type Signal = {type:Analysis["manipulation"][number]["type"]; re:RegExp; explanation:string; severity:1|2|3|4};
const englishSignals: Signal[] = [
 {type:"AUTHORITY",re:/\b(?:digital arrest|(?:i am|i'm|this is|claim(?:s|ed|ing)? to be|posing as|from)\s+(?:an? |the )?(?:police(?: officer)?|cbi|trai|court|bank officer|law enforcement))\b/i,explanation:"A claimed official role can pressure you to comply before you verify it.",severity:3},
 {type:"FEAR",re:/\b(?:digital arrest|arrest you|you will be arrested|threaten\w* (?:you |me |with )?arrest|(?:suspend|block|freeze) your account|account will be (?:blocked|suspended|frozen))\b/i,explanation:"A threat of arrest or account loss can make it harder to pause.",severity:3},
 {type:"URGENCY",re:/\b(?:act now|immediately|within \d+ minutes|right now|final warning)\b/i,explanation:"A short deadline reduces time to check the request independently.",severity:2},
 {type:"FINANCIAL",re:/\b(?:transfer (?:money|funds|₹?\d)|(?:send|pay) (?:money|funds|₹?\d|now|immediately)|demand\w* (?:immediate )?payment|payment for verification)\b/i,explanation:"A demand to move money shifts the interaction from a claim to a financial decision.",severity:3},
 {type:"ISOLATION",re:/\b(?:(?:do not|don't|cannot|can't|must not) (?:contact|call|tell|speak to) (?:your |any |the )?(?:family|friends|bank|anyone)|(?:do not|don't|cannot|can't|must not) (?:disconnect|hang up)|stay on (?:the|this) (?:video )?call)\b/i,explanation:"Restricting contact makes it harder to get outside help.",severity:3},
 {type:"SECRECY",re:/\b(?:keep (?:it|this|the case) secret|tell no one|do not tell anyone|don't tell anyone|do not share this investigation)\b/i,explanation:"A secrecy demand discourages independent scrutiny.",severity:3}
];
const digitalArrest = /\bdigital arrest\b|डिजिटल\s+अरेस्ट|डिजिटल\s+गिरफ्तार/iu;
const localizedSignals: Record<Signal["type"],RegExp> = {
 AUTHORITY:/डिजिटल\s+(?:अरेस्ट|गिरफ्तार)|(?:पुलिस|सीबीआई)\s+(?:अफसर|अधिकारी|से बोल)|\b(?:police|cbi)\s+(?:se bol raha|se bol rahi|officer hoon)\b/iu,
 FEAR:/गिरफ्तार\s+(?:करेंगे|कर देंगे|हो जाओगे)|अरेस्ट\s+करेंगे|\barrest\s+kar\s*(?:denge|dunga|dungi)\b/iu,
 URGENCY:/तुरंत|अभी\s+के\s+अभी|\b(?:abhi ke abhi|turant)\b/iu,
 FINANCIAL:/(?:पैसे|रुपये)\s+(?:भेजो|भेजिए|ट्रांसफर करो|जमा करो)|\b(?:paise|paisa)\s+(?:bhejo|bhejiye|transfer karo|jama karo)\b/iu,
 ISOLATION:/(?:परिवार|घरवालों)\s+(?:को मत बताओ|से बात मत करो)|\b(?:family|gharwalon)\s+(?:ko mat batao|se baat mat karo)\b/iu,
 SECRECY:/किसी\s+को\s+मत\s+बताओ|गुप्त\s+रखो|\bkisi\s+ko\s+mat\s+batao\b/iu,
};
const signals=englishSignals.map(signal=>({
 ...signal,
 re:new RegExp(`${signal.re.source}|${localizedSignals[signal.type].source}`,"iu"),
}));
const credential = /\b(?<!never )(?<!not )(?<!don't )(?:share|send|tell (?:me|us)|provide|enter|give (?:me|us))\s+(?:us |me )?(?:the |your )?(?:otp|pin|password|one-time password)\b|(?:\b(?:otp|pin|password)\b|ओटीपी|पिन|पासवर्ड)\s+(?:बताओ|बताइए|भेजो|भेजिए|batao\b|bhejo\b)/iu;
const remote = /\b(?:install|download|enable)\s+(?:a |the )?(?:remote[- ]access(?: app| software)?|anydesk|teamviewer|screen sharing)\b/i;
export const claimPatterns = [
 {re:digitalArrest,claim:"The sender claims you are under digital arrest.",source:"cbi-arrest",explanation:"CBI says digital arrest has no legal basis."},
 {re:credential,claim:"You are being asked to disclose a security credential.",source:"rbi-otp",explanation:"RBI advises keeping OTPs, PINs and passwords private."},
 {re:remote,claim:"You are being told to grant remote access.",source:"rbi-remote",explanation:"RBI warns against installing screen-sharing software on an unsolicited request."},
 {re:/\b(?:payment|transfer (?:money|funds)) for (?:account )?verification\b/i,claim:"You are being asked to move money for verification.",source:"mha-coercion",explanation:"The Ministry of Home Affairs describes money demands to resolve a supposed case as a digital arrest scam pattern."},
 {re:/\btrai\b.{0,100}\b(?:disconnect|deactivat|suspend)/i,claim:"The sender claims TRAI will disconnect your service.",source:"trai-impersonation",explanation:"TRAI states that it does not contact customers about mobile number disconnection."}
];
function observed(text:string,re:RegExp) {
 const match=re.exec(text);
 if (!match) return null;
 const start=text.lastIndexOf("\n", match.index-1)+1;
 const end=text.indexOf("\n",match.index+match[0].length);
 return text.slice(Math.max(start,match.index-80),Math.min(end===-1?text.length:end,match.index+match[0].length+120)).trim().slice(0,360);
}
export function ruleBased(evidence: Evidence): Analysis {
 const text=evidence.text;
 const manipulation=signals.flatMap(({type,re,explanation,severity})=>{
  const quote=observed(text,re);
  return quote ? [{type,severity,evidence:quote,evidenceKind:textQuote,explanation}] : [];
 });
 const found=new Set(manipulation.map(item=>item.type));
 const arrest=digitalArrest.test(text);
 const money=found.has("FINANCIAL");
 const high=arrest || credential.test(text) || remote.test(text) || (money && (found.has("FEAR") || found.has("AUTHORITY") || found.has("ISOLATION") || found.has("URGENCY")));
 const critical=money && (arrest || (found.has("AUTHORITY") && found.has("FEAR") && found.has("ISOLATION")));
 const claims:Analysis["claims"]=claimPatterns.flatMap(pattern=>{
  const quote=observed(text,pattern.re);
  return quote ? [{claim:pattern.claim,evidence:quote,evidenceKind:textQuote,status:pattern.source==="mha-coercion"?"SUSPICIOUS_BUT_UNVERIFIED":"CONTRADICTED_BY_GUIDANCE",sourceIds:[pattern.source],explanation:pattern.explanation,recommendedAction:pause}] : [];
 });
 for (const item of manipulation) {
  if (claims.some(claim=>claim.evidence===item.evidence)) continue;
  claims.push({claim:item.explanation,evidence:item.evidence,evidenceKind:textQuote,status:"SUSPICIOUS_BUT_UNVERIFIED",sourceIds:[],explanation:"The wording is a warning sign. The underlying claim needs independent verification.",recommendedAction:verify});
 }
 return {
  riskLevel:critical?"CRITICAL":high?"HIGH":manipulation.length?"CAUTION":text.length<20?"INSUFFICIENT_INFORMATION":"LOW_OBSERVED_RISK",
  summary:critical?"A money demand appears alongside a digital arrest claim or several coercion signals.":high?"The text contains strong warning signs such as a threat, sensitive request or coercive demand.":manipulation.length?"The text contains warning signs that warrant independent verification.":!text?"Describe what the image says to get a text-based assessment.":"The text alone gives limited grounds to assess the request.",
  immediateAction:high?pause:verify,
  manipulation,claims:claims.slice(0,8),
  recommendedActions:[high?pause:verify,"Ask a trusted person to help you verify the request.","Use official reporting channels if you suspect fraud."],
  uncertainties,
  limitations:[...limitations,...(evidence.image?["The rules engine only evaluated the submitted text. Describe the image for a text assessment."]:[])]
 };
}
