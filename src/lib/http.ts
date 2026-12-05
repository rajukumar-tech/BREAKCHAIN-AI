import { evidenceSchema, maxBody, type Evidence } from "./schema.ts";
import { matchesImage } from "./image.ts";
import { analyze } from "./provider.ts";

const noStore={"Cache-Control":"no-store"};
const fail=(message:string,status:number)=>Response.json({message},{status,headers:noStore});
const buckets=new Map<string,{end:number;count:number}>();
function retryDelay(key:string) {
 const now=Date.now();
 if (buckets.size>=1024) {
  for (const [id,bucket] of buckets) if (now>=bucket.end) buckets.delete(id);
  if (buckets.size>=1024 && !buckets.has(key)) return 60;
 }
 const bucket=buckets.get(key);
 if (!bucket || now>=bucket.end) {buckets.set(key,{end:now+60000,count:1});return 0;}
 if (bucket.count>=12) return Math.ceil((bucket.end-now)/1000);
 bucket.count++;
 return 0;
}
export function validImage(image: NonNullable<Evidence["image"]>) {
 const bytes=Buffer.from(image.data,"base64");
 return bytes.toString("base64")===image.data && matchesImage(bytes,image.type);
}
function allowedOrigin(request:Request) {
 if(request.headers.get("sec-fetch-site")==="cross-site")return false;
 const origin=request.headers.get("origin");
 if(!origin)return true;
 if(process.env.BREAKCHAIN_PUBLIC_ORIGIN)return origin===process.env.BREAKCHAIN_PUBLIC_ORIGIN;
 const url=new URL(request.url);
 const host=request.headers.get("host");
 // Next can construct the Request URL from its bind address rather than the browser Host.
 return origin===(host?`${url.protocol}//${host}`:url.origin);
}
export async function handleAnalysis(request:Request,run:typeof analyze=analyze) {
 if (!/^application\/json(?:;|$)/i.test(request.headers.get("content-type")??"")) return fail("Send a JSON request.",415);
 if (!allowedOrigin(request)) return fail("This request must come from BREAKCHAIN.",403);
 if (Number(request.headers.get("content-length"))>maxBody) return fail("The submission is too large.",413);
 const client=process.env.VERCEL==="1"?request.headers.get("x-vercel-forwarded-for")?.slice(0,100)??"shared":"local";
 const retryAfter=retryDelay(client);
 if (retryAfter) return Response.json({message:"Too many requests. Try again in a minute."},{status:429,headers:{...noStore,"Retry-After":String(retryAfter)}});
 let body:unknown;
 try {
  const reader=request.body?.getReader();
  const chunks:Uint8Array[]=[];
  let size=0;
  if (reader) {
   while (true) {
    const {done,value}=await reader.read();
    if(done) break;
    size+=value.length;
    if(size>maxBody){void reader.cancel().catch(()=>{});return fail("The submission is too large.",413);}
    chunks.push(value);
   }
  }
  body=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(Buffer.concat(chunks,size)));
 } catch {return fail("The submission could not be read.",400);}
 const parsed=evidenceSchema.safeParse(body);
 if (!parsed.success) return fail("Enter up to 6,000 characters or add a PNG, JPEG or WebP image up to 3 MB.",400);
 if (parsed.data.image && !validImage(parsed.data.image)) return fail("The image could not be validated. Try another screenshot.",400);
 try {
  const result=await run(parsed.data,{key:process.env.GEMINI_API_KEY,primary:process.env.GEMINI_PRIMARY_MODEL,backup:process.env.GEMINI_BACKUP_MODEL});
  return Response.json(result,{headers:noStore});
 } catch {return fail("Analysis could not finish. Try again or use the Safety Check.",500);}
}
