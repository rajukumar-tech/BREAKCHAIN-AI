export function redact(text:string) {
 return text.replace(/\b(otp|pin|password|passcode|account(?: number)?|aadhaar|cvv)\s*(?::|=)\s*[A-Za-z0-9@#$!._-]{3,}/gi,"$1: [redacted]")
 .replace(/\b(otp|pin|passcode|account(?: number)?|aadhaar|cvv)\s+is\s+\d[\d -]{2,}\d\b/gi,"$1: [redacted]")
 .replace(/\b(password)\s+is\s+[A-Za-z0-9@#$!._-]{3,}/gi,"$1: [redacted]")
 .replace(/(ओटीपी|पिन|पासवर्ड|आधार|खाता नंबर)\s*[:=]\s*[A-Za-z0-9०-९@#$!._-]{3,}/gu,"$1: [redacted]")
 .replace(/\b\d{4,8}(?=\s*(?:is your|is the)\s+(?:otp|pin))/gi,"[redacted]")
 .replace(/\b(?:\d[ -]?){11,18}\b/g,"[redacted number]");
}
