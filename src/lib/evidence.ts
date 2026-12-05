export const evidenceTypes = ["SMS","WhatsApp","Email","Phone call","Notice","Other"] as const;
export const dimensions = ["AUTHORITY","FEAR","URGENCY","FINANCIAL","ISOLATION","SECRECY"] as const;
export const maxImage = 3 * 1024 * 1024;
export const maxBody = 4_300_000;
export const imageTypes = ["image/png","image/jpeg","image/webp"] as const;
