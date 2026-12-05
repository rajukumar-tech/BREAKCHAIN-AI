import { evidenceTypes, dimensions, maxImage, imageTypes } from "./evidence.ts";
export { maxBody, maxImage } from "./evidence.ts";
import { z } from "zod";

export const statuses = ["CONTRADICTED_BY_GUIDANCE","CONSISTENT_WITH_GUIDANCE","SUSPICIOUS_BUT_UNVERIFIED","INSUFFICIENT_EVIDENCE"] as const;
export const risks = ["CRITICAL","HIGH","CAUTION","LOW_OBSERVED_RISK","INSUFFICIENT_INFORMATION"] as const;
export const evidenceSchema = z.object({
 type:z.enum(evidenceTypes),
 text:z.string().trim().max(6000),
 image:z.object({type:z.enum(imageTypes),data:z.string().min(16).max(maxImage * 4 / 3).regex(/^[A-Za-z0-9+/]+={0,2}$/)}).optional()
}).strict().refine(value=>Boolean(value.text || value.image),"Enter a message or add an image.");
export type Evidence = z.infer<typeof evidenceSchema>;
const words = z.string().trim().min(1).max(500);
const quote = z.string().trim().min(1).max(360);
const evidenceKind = z.enum(["TEXT_QUOTE","IMAGE_OBSERVATION"]);
export const analysisSchema = z.object({
 riskLevel:z.enum(risks),
 summary:words,
 immediateAction:words,
 manipulation:z.array(z.object({type:z.enum(dimensions),severity:z.number().int().min(1).max(4),evidence:quote,evidenceKind,explanation:words})).max(6),
 claims:z.array(z.object({claim:words,evidence:quote,evidenceKind,status:z.enum(statuses),explanation:words,sourceIds:z.array(z.string().max(80)).max(3),recommendedAction:words})).max(8),
 recommendedActions:z.array(words).min(1).max(6),
 uncertainties:z.array(words).min(1).max(6),
 limitations:z.array(words).min(1).max(4)
});
export const responseSchema = analysisSchema.extend({
 schemaVersion:z.literal("1.0"),
 meta:z.object({analysisMode:z.enum(["AI_PRIMARY","AI_BACKUP","RULE_BASED","INSUFFICIENT_INFORMATION"]),model:z.string().nullable(),requestId:z.uuid()})
});
export type Analysis = z.infer<typeof analysisSchema>;
export type Result = z.infer<typeof responseSchema>;
