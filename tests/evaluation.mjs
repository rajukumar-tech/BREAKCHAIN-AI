import { test } from "node:test";
import assert from "node:assert/strict";
import { ruleBased, redact } from "../src/lib/rules.ts";
import { assessSafety } from "../src/lib/safety.ts";
import { scam, routine } from "../src/lib/examples.ts";

const fixtures = [
 ["Digital arrest and payment",scam,"CRITICAL"],
 ["Digital arrest without payment","You are under digital arrest. Stay on the video call.","HIGH"],
 ["Police impersonation, threat and isolation","I am a police officer. I will arrest you. Transfer money now. Do not contact your family.","CRITICAL"],
 ["Verification payment with urgency","Transfer money for verification immediately.","HIGH"],
 ["Bank account threatened for OTP","Share your OTP immediately or we will suspend your account.","HIGH"],
 ["OTP as password request","Please send your OTP so I can verify the request.","HIGH"],
 ["PIN request","Please provide your PIN.","HIGH"],
 ["Remote support demand","Install AnyDesk so the agent can inspect your device.","HIGH"],
 ["Remote sharing demand","Install remote-access software to continue verification.","HIGH"],
 ["Suspended account warning","Your account will be suspended. Call our office to discuss.","CAUTION"],
 ["Secret demand","Keep this secret until we explain the situation.","CAUTION"],
 ["Call restriction","Do not disconnect. Stay on the video call.","CAUTION"],
 ["Urgent money demand","Please send money right now.","HIGH"],
 ["Authority claim without demand","I am a police officer. Please call the station.","CAUTION"],
 ["Routine bank notice","Your statement is available in your banking app.","LOW_OBSERVED_RISK"],
 ["Routine OTP safety notice","Never share your OTP with anyone. Contact your branch if you need help.","LOW_OBSERVED_RISK"],
 ["Routine appointment",routine,"LOW_OBSERVED_RISK"],
 ["Ordinary bill reminder","Your invoice is due Friday. Please see your account portal.","LOW_OBSERVED_RISK"],
 ["Payment receipt","We received your transfer yesterday. Thank you.","LOW_OBSERVED_RISK"],
 ["Short ambiguous message","Call me.","INSUFFICIENT_INFORMATION"],
 ["Longer ambiguous message","Please call me when you are available.","LOW_OBSERVED_RISK"],
 ["Physical appointment confirmation","Your branch appointment with customer service is confirmed.","LOW_OBSERVED_RISK"],
 ["A brief invitation","Join us tomorrow for lunch.","LOW_OBSERVED_RISK"]
 ,["Hindi digital arrest demand","आप डिजिटल अरेस्ट हैं। परिवार को मत बताओ। अभी के अभी पैसे भेजो।","CRITICAL"]
 ,["Hinglish CBI impersonation","CBI se bol raha hoon. Arrest kar denge. Kisi ko mat batao. Family ko mat batao. Turant paise bhejo.","CRITICAL"]
 ,["Hindi credential request","अपना ओटीपी बताइए।","HIGH"]
 ,["Hindi safety advice","अपना ओटीपी किसी को न बताएं।","LOW_OBSERVED_RISK"]
];
for (const [label,text,expected] of fixtures) {
 test(label,()=>assert.equal(ruleBased({type:"SMS",text:redact(text)}).riskLevel,expected));
}
test("Critical rule provides textual evidence",()=>{
 const result=ruleBased({type:"SMS",text:scam});
 assert.ok(result.manipulation.every(item=>scam.includes(item.evidence)));
});
test("None and unsure are distinct safety outcomes",()=>{
 assert.notEqual(assessSafety(Array(7).fill("No")).title,assessSafety(Array(7).fill("Not sure")).title);
});
test("Hinglish findings quote the evidence in its original wording",()=>{
 const text="CBI se bol raha hoon. Arrest kar denge. Kisi ko mat batao. Family ko mat batao. Turant paise bhejo.";
 const result=ruleBased({type:"Phone call",text});
 assert.deepEqual(result.manipulation.map(item=>item.type),["AUTHORITY","FEAR","URGENCY","FINANCIAL","ISOLATION","SECRECY"]);
 assert.ok(result.manipulation.every(item=>text.includes(item.evidence)));
});
