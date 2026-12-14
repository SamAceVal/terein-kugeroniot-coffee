// One-step local demo: `npm run demo`, or double-click start-demo.cmd on Windows.
// Creates .env on first run, installs packages, resets the database to sample data,
// builds the site and opens http://localhost:3000. Uses only Node's built-ins so it
// can run before `npm install`.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";

const PORT = process.env.PORT || "3000";
const URL = `http://localhost:${PORT}`;
const say = (s = "") => console.log(s);
const fail = (s) => { console.error(`\n${s}\n`); process.exit(1); };

function readEnv() {
  const env = {};
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*(#.*)?$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return env;
}

function run(cmd, args, extraEnv = {}) {
  const r = spawnSync(cmd, args, { stdio: "inherit", shell: true, env: { ...process.env, ...extraEnv } });
  if (r.status !== 0) fail(`Step failed: ${cmd} ${args.join(" ")}`);
}

const major = Number(process.versions.node.split(".")[0]);
if (major < 20) fail(`Node.js ${process.versions.node} is too old. Install the LTS version from https://nodejs.org`);

// 1. First run: write .env
if (!existsSync(".env")) {
  say("First run: let's connect a database.");
  say("Paste your database connection string (it starts with postgresql://).");
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const url = (await rl.question("> ")).trim().replace(/^psql\s+/, "").replace(/^["']|["']$/g, "");
  rl.close();
  if (!/^postgres(ql)?:\/\//.test(url)) fail("That doesn't look like a connection string. Run this again and paste the one that starts with postgresql://");
  writeFileSync(".env", [
    "# Local demo settings, written by scripts/demo.mjs. Delete this file to start over.",
    `DATABASE_URL="${url}"`,
    `SITE_URL="${URL}"`,
    'DEMO_MODE="yes"',
    'ADMIN_PASSWORD="demo-staff-2026"',
    `SESSION_SECRET="${randomBytes(32).toString("hex")}"`,
    "",
  ].join("\n"));
  say("Saved your settings in .env\n");
}

const env = readEnv();
if (!env.DATABASE_URL) fail("DATABASE_URL is missing from .env. Delete .env and run this again.");
if (env.DEMO_MODE !== "yes") fail('This starter resets the database to sample data, so it only runs with DEMO_MODE="yes" in .env.');

// Neon's pooled address (-pooler) can't run database migrations; use the direct one for that step.
const directUrl = env.DATABASE_URL.replace("-pooler.", ".");

// 2. Packages
if (!existsSync("node_modules")) {
  say("Installing packages. The first time takes a few minutes...");
  run("npm", ["install", "--no-audit", "--no-fund"]);
}

// 3. Database: create tables and load sample data
say("\nPreparing the database...");
run("npx", ["prisma", "migrate", "deploy"], { DATABASE_URL: directUrl });
say("Loading sample data (this resets anything entered in a previous demo)...");
run("npx", ["tsx", "prisma/seed.ts"]);

// 4. Build once, then start
if (!existsSync(".next/BUILD_ID") || process.argv.includes("--rebuild")) {
  say("\nBuilding the site. This takes a minute or two...");
  run("npx", ["next", "build"]);
}

say(`\nStarting the site at ${URL}`);
say(`Staff area: ${URL}/admin   password: ${env.ADMIN_PASSWORD || "(see ADMIN_PASSWORD in .env)"}`);
say("Leave this window open during the demo. Close it, or press Ctrl+C, to stop.\n");
const server = spawn("npx", ["next", "start", "-p", PORT], { stdio: "inherit", shell: true });
setTimeout(() => {
  const open = process.platform === "win32" ? `start "" ${URL}` : process.platform === "darwin" ? `open ${URL}` : `xdg-open ${URL}`;
  spawn(open, { shell: true, stdio: "ignore" }).on("error", () => {});
}, 4000);
server.on("exit", (code) => process.exit(code ?? 0));
