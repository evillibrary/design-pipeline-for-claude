// Opens a browser for render checks and screenshots, through playwright-core.
// Tries the browser named in BROWSER (msedge or chrome), then Edge, then Chrome, so it works on
// Windows (Edge is always there) and on a Mac (usually Chrome). Usage:
//   import { launch } from "../../tools/browser.mjs";   const browser = await launch();
import { chromium } from "playwright-core";

export async function launch(options = {}) {
  const wanted = process.env.BROWSER ? [process.env.BROWSER] : [];
  const tried = [];
  for (const channel of [...wanted, "msedge", "chrome"]) {
    try {
      const browser = await chromium.launch({ channel, ...options });
      browser.channelName = channel === "msedge" ? "Edge" : channel === "chrome" ? "Chrome" : channel;
      return browser;
    } catch (e) {
      tried.push(`${channel}: ${String(e.message).split("\n")[0]}`);
    }
  }
  throw new Error("Couldn't open Edge or Chrome for screenshots. Install one of them.\n  " + tried.join("\n  "));
}
