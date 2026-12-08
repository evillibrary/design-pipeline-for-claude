// Screenshot a live site for the inspiration library.
// Usage: node library/snap.mjs <url> <out.png>
// Uses Edge or Chrome through playwright-core, desktop viewport 1440 x 900, the first screen only.
import { launch } from '../tools/browser.mjs';

const [url, out] = process.argv.slice(2);
if (!url || !out) {
  console.error('Usage: node library/snap.mjs <url> <out.png>');
  process.exit(2);
}

const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
  } catch {
    // Busy sites never go idle; whatever has loaded by now is usually enough.
  }
  await page.waitForTimeout(2000);
  await page.screenshot({ path: out });
  console.log(out);
} finally {
  await browser.close();
}
