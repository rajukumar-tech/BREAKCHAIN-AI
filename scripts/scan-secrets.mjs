import { execFileSync } from "node:child_process";
import { readFile, readdir, lstat } from "node:fs/promises";
import { join } from "node:path";

const git=(...args)=>execFileSync("git",args,{maxBuffer:64*1024*1024});
const paths=git("ls-files","-z","--cached","--others","--exclude-standard").toString().split("\0").filter(Boolean);
const assets=(await readdir(".next/static",{recursive:true,withFileTypes:true})).filter(entry=>entry.isFile());
const issues=[];
const patterns=[
 ["Google API key",/\bAIza[\w-]{35}\b/],
 ["GitHub token",/\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})\b/],
 ["AWS access key ID",/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
 ["Private key",/-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/]
];
function check(data,location){
 const text=data.toString("utf8");
 for(const [name,pattern] of patterns)if(pattern.test(text))issues.push({name,location});
 const configured=process.env.GEMINI_API_KEY;
 if(configured && configured.length>10 && data.includes(configured))issues.push({name:"configured Gemini key",location});
}
for(const path of paths){
 if((await lstat(path)).isFile())check(await readFile(path),path);
}
for(const asset of assets){
 const path=join(asset.parentPath,asset.name);
 check(await readFile(path),path);
}
let historicalBlobs=0;
for(const line of git("rev-list","--objects","--all").toString().trim().split("\n").filter(Boolean)){
 const id=line.split(" ",1)[0];
 if(git("cat-file","-t",id).toString().trim()!=="blob")continue;
 check(git("cat-file","blob",id),`history object ${id}`);
 historicalBlobs++;
}
console.log(`Scanned ${paths.length} tracked or nonignored working-tree paths, ${assets.length} public build assets, and ${historicalBlobs} reachable historical blobs.`);
if(issues.length){
 for(const {name,location} of issues)console.error(`${name}: ${location}`);
 process.exitCode=1;
}else{
 console.log("No matching secret patterns or configured key found.");
}
