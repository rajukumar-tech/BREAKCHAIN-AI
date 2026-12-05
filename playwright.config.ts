import { defineConfig } from "@playwright/test";
const existingServer=process.env.BREAKCHAIN_E2E_EXISTING==="1";
export default defineConfig({
 testDir:"./tests/e2e",
 fullyParallel:false,
 workers:1,
 use:{baseURL:"http://localhost:3100",browserName:"chromium",screenshot:"only-on-failure",trace:"retain-on-failure"},
 webServer:existingServer?undefined:{command:"npm run dev -- --port 3100",url:"http://localhost:3100/api/health",reuseExistingServer:false,timeout:120000,env:{GEMINI_API_KEY:"",BREAKCHAIN_E2E:"1"}}
});
