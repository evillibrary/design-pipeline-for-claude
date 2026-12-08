// A small web server for the Design Pipeline folder, so scene pages can load shared files and
// fonts the way they will in a build. Used by build.mjs and still.mjs. On its own:
//
//   node tools/video/serve.mjs        then open the address it prints, plus a scene's path
import { createServer } from "node:http";
import { existsSync, statSync, createReadStream } from "node:fs";
import { resolve, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".woff2": "font/woff2", ".wav": "audio/wav", ".mp4": "video/mp4" };

export async function serve(port = 0) {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path === "/favicon.ico") { res.writeHead(204); return res.end(); }
    const file = resolve(root, "." + path);
    if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TYPES[extname(file).toLowerCase()] || "application/octet-stream", "cache-control": "no-store" });
    createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(port, "127.0.0.1", r));
  server.base = `http://127.0.0.1:${server.address().port}/`;
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const s = await serve(+process.argv[2] || 8123);
  console.log(`Serving the Design Pipeline folder at ${s.base}  (Ctrl+C to stop)`);
  console.log(`For example: ${s.base}examples/bassline-8bit/video/scenes/1-before.html`);
}
