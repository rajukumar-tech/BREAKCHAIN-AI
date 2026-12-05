export const stages=[
 {message:"This is a police officer. Your account is linked to a parcel investigation.",tactic:"Claimed authority",priority:"Verify the caller independently.",guidance:"mha-coercion"},
 {message:"You are under digital arrest. You will be arrested if you disconnect.",tactic:"Fear and intimidation",priority:"Stop and seek independent advice.",guidance:"cbi-arrest"},
 {message:"Keep this secret. Do not contact your family. Stay on this video call.",tactic:"Secrecy and isolation",priority:"Contact someone you trust when safe.",guidance:"mha-coercion"},
 {message:"Transfer money for verification immediately.",tactic:"Financial pressure and urgency",priority:"Do not transfer money.",guidance:"mha-coercion"}
] as const;
export const scam=stages.map(stage=>stage.message).join("\n");
export const routine="Your appointment is confirmed for tomorrow at 10 AM. Contact our office if you need to reschedule."
