import type { NextConfig } from "next";
const config:NextConfig={
 ...(process.env.BREAKCHAIN_E2E==="1"?{distDir:".next-e2e"}:{}),
 ...(process.env.BREAKCHAIN_CONTAINER==="1"?{output:"standalone"}:{}),
 poweredByHeader:false,
 async headers(){
  return [{source:"/:path*",headers:[
   {key:"X-Content-Type-Options",value:"nosniff"},
   {key:"X-Frame-Options",value:"DENY"},
   {key:"Content-Security-Policy",value:"frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'"},
   {key:"Referrer-Policy",value:"no-referrer"},
   {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"}
  ]}];
 }
};
export default config;
