// Serves out/ under /events/ the way Hostinger does, so the static export can be checked locally.
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "out");
const base = "/events";
const port = Number(process.env.PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".ico": "image/x-icon", ".svg": "image/svg+xml",
  ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain",
};

createServer((req, res) => {
  const url = new URL(req.url || "/", "http://localhost");
  if (url.pathname === "/") { res.writeHead(302, { Location: base + "/" }); return res.end(); }
  if (!url.pathname.startsWith(base)) { res.writeHead(404); return res.end("Not found"); }
  let file = normalize(join(root, decodeURIComponent(url.pathname.slice(base.length))));
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!url.pathname.endsWith("/")) { res.writeHead(301, { Location: url.pathname + "/" + url.search }); return res.end(); }
    file = join(file, "index.html");
  }
  if (!existsSync(file)) { res.writeHead(404, { "Content-Type": "text/html" }); return createReadStream(join(root, "404.html")).pipe(res); }
  res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`Preview: http://localhost:${port}${base}/`));
