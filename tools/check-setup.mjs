// Checks what this folder needs and says what's missing, in plain words.
// Run from the folder: node tools/check-setup.mjs
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lines = [];
const ok = (what, detail = "") => lines.push(`  OK       ${what}${detail ? " (" + detail + ")" : ""}`);
const missing = (what, fix) => lines.push(`  MISSING  ${what}: ${fix}`);
const optional = (what, fix) => lines.push(`  OPTIONAL ${what}: ${fix}`);
const run = (cmd) => { try { return execSync(cmd, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return null; } };

ok("Node.js", process.version);

if (existsSync(join(root, "node_modules", "playwright-core"))) {
  ok("playwright-core (screenshots)");
  try {
    const { launch } = await import("./browser.mjs");
    const b = await launch();
    ok("a browser for screenshots", b.channelName + " " + b.version());
    await b.close();
  } catch (e) {
    missing("a browser for screenshots", "install Microsoft Edge or Google Chrome");
  }
} else {
  missing("playwright-core (screenshots)", "run `npm install` in this folder");
}

const py = run("python --version") || run("python3 --version") || run("py --version");
py ? ok("Python", py) : optional("Python", "only needed for the inspiration library; install Python 3 from python.org");

const git = run("git --version");
git ? ok("git", git) : optional("git", "for save points; install from git-scm.com");

const claude = run(process.platform === "win32" ? "where claude" : "which claude");
claude ? ok("claude command", "the library can classify on its own")
       : optional("claude command", "not on PATH; fine: the library will ask Claude in the chat instead");

existsSync(join(homedir(), ".claude", "skills", "impeccable"))
  ? ok("Impeccable (design checks)")
  : optional("Impeccable (design checks)", "npx impeccable install --user --providers=claude --no-hooks");

console.log("Design Pipeline setup check\n" + lines.join("\n"));
