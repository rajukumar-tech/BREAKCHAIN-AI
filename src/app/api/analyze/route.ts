import { handleAnalysis } from "../../../lib/http";
export const maxDuration=30;
export const runtime="nodejs";
export async function POST(request:Request) {return handleAnalysis(request);}
