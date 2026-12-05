import { maxImage, type imageTypes } from "./evidence.ts";

const boundedDimensions=(width:number,height:number)=>width>0 && height>0 && width*height<=25000000;

function jpegDimensions(view:DataView) {
 let offset=2;
 let frame=false;
 while(offset+3<view.byteLength){
  if(view.getUint8(offset++)!==255)return false;
  while(offset<view.byteLength && view.getUint8(offset)===255)offset++;
  if(offset+2>=view.byteLength)return false;
  const marker=view.getUint8(offset++);
  const length=view.getUint16(offset);
  if(length<2 || offset+length>view.byteLength-2)return false;
  if(marker===0xda)return frame && length>=8 && offset+length<view.byteLength-2;
  if((marker>=0xc0 && marker<=0xcf) && ![0xc4,0xc8,0xcc].includes(marker)){
   if(length<11 || !boundedDimensions(view.getUint16(offset+5),view.getUint16(offset+3)))return false;
   frame=true;
  }
  offset+=length;
 }
 return false;
}

export function matchesImage(bytes:Uint8Array,type:(typeof imageTypes)[number]) {
 if(bytes.length>maxImage || bytes.length<20) return false;
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const tag=(start:number)=>String.fromCharCode(...bytes.subarray(start,start+4));
 if(type==="image/png"){
  if(bytes.length<57 || view.getUint32(0)!==0x89504e47 || view.getUint32(4)!==0x0d0a1a0a ||
   view.getUint32(8)!==13 || tag(12)!=="IHDR" || !boundedDimensions(view.getUint32(16),view.getUint32(20)))return false;
  let hasData=false;
  for(let offset=33;offset+12<=bytes.length;){
   const length=view.getUint32(offset);
   const next=offset+12+length;
   if(next>bytes.length)return false;
   const chunk=tag(offset+4);
   if(chunk==="IEND")return hasData && length===0 && next===bytes.length;
   if(chunk==="IDAT" && length>0)hasData=true;
   offset=next;
  }
  return false;
 }
 if(type==="image/jpeg") return view.getUint16(0)===0xffd8 && view.getUint16(bytes.length-2)===0xffd9 && jpegDimensions(view);
 if(tag(0)!=="RIFF" || view.getUint32(4,true)!==bytes.length-8 || tag(8)!=="WEBP")return false;
 let hasImage=false;
 let extended=false;
 for(let offset=12;offset+8<=bytes.length;){
  const chunk=tag(offset);
  const size=view.getUint32(offset+4,true);
  const start=offset+8;
  const next=start+size+(size%2);
  if(next>bytes.length)return false;
  if(chunk==="VP8X"){
   if(offset!==12 || size!==10)return false;
   const uint24=(index:number)=>bytes[index]+bytes[index+1]*256+bytes[index+2]*65536;
   if(!boundedDimensions(1+uint24(start+4),1+uint24(start+7)))return false;
   extended=true;
  }else if(chunk==="VP8L"){
   if(size<5 || bytes[start]!==0x2f)return false;
   const dimensions=view.getUint32(start+1,true);
   if(!boundedDimensions(1+(dimensions&0x3fff),1+((dimensions>>>14)&0x3fff)))return false;
   hasImage=true;
  }else if(chunk==="VP8 "){
   if(size<10 || bytes[start+3]!==0x9d || bytes[start+4]!==1 || bytes[start+5]!==0x2a)return false;
   if(!boundedDimensions(view.getUint16(start+6,true)&0x3fff,view.getUint16(start+8,true)&0x3fff))return false;
   hasImage=true;
  }else if(chunk==="ANMF" && extended && size>24){
   hasImage=true;
  }
  offset=next;
  if(offset===bytes.length)return hasImage;
 }
 return false;
}
