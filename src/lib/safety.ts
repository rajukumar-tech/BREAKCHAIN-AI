export const questions = [
 "Is someone threatening you with arrest?",
 "Are they demanding immediate payment?",
 "Are they asking you to keep the interaction secret?",
 "Are they preventing you from contacting your family?",
 "Are they asking for an OTP, PIN or password?",
 "Are they asking you to install remote-access software?",
 "Are they pressuring you to act without independent verification?"
];
export type Answer = "Yes" | "No" | "Not sure";
export function assessSafety(answers: (Answer | undefined)[]) {
 if (questions.some((_,index)=>!answers[index])) return null;
 if (answers.includes("Yes")) return {title:"Pause now. Do not pay.",text:"End the suspicious interaction when safe. Contact someone you trust and verify independently."};
 if (answers.includes("Not sure")) return {title:"Pause and verify independently.",text:"Get a second opinion before sending money or sharing information."};
 return {title:"No warning signs reported",text:"These answers cannot establish legitimacy. Verify the request independently before you pay."};
}
