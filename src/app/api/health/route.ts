export function GET() {
 return Response.json({status:"ok",geminiConfigured:Boolean(process.env.GEMINI_API_KEY),version:"1.0.0"},{headers:{"Cache-Control":"no-store"}});
}
