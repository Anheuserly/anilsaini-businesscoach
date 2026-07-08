import { readFileSync } from "node:fs";

const expectedWorkerName = "anilsaini-businesscoach";
const packageJson = JSON.parse(readFileSync("package.json", "utf8"));
const wranglerConfig = readFileSync("wrangler.jsonc", "utf8");

const checks = [
  {
    ok: packageJson.name === expectedWorkerName,
    message: `package.json name must be "${expectedWorkerName}"`,
  },
  {
    ok: wranglerConfig.includes(`"name": "${expectedWorkerName}"`),
    message: `wrangler.jsonc Worker name must be "${expectedWorkerName}"`,
  },
  {
    ok: wranglerConfig.includes(`"service": "${expectedWorkerName}"`),
    message: `WORKER_SELF_REFERENCE must point to "${expectedWorkerName}"`,
  },
  {
    ok: !wranglerConfig.includes(`"service": "amcmep"`),
    message: 'WORKER_SELF_REFERENCE still points to old Worker "amcmep"',
  },
];

const failures = checks.filter((check) => !check.ok);

if (failures.length > 0) {
  console.error("Cloudflare configuration check failed:");
  for (const failure of failures) {
    console.error(`- ${failure.message}`);
  }
  process.exit(1);
}

console.log(`Cloudflare configuration OK for ${expectedWorkerName}.`);
