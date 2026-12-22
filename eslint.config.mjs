import next from "eslint-config-next";
import ts from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "src/generated/**", "next-env.d.ts", "playwright-report/**", "test-results/**"] },
  ...next,
  ...ts,
];
export default config;
