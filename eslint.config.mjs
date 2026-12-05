import next from "eslint-config-next/core-web-vitals";
export default [...next, { ignores: [".next/**", ".next-e2e/**", "next-env.d.ts"] }];
