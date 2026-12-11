#!/usr/bin/env node
// Tiny zero-dependency static server for local preview, mirroring GitHub Pages:
// "/about/" serves about/index.html, "/about" redirects to "/about/",
// unknown paths get /404.html with status 404. Only paths on the build allow-list
// (scripts/site-files.mjs) are served, so drafts, notes and tooling stay private here too.
// Usage: node scripts/serve.mjs [port]   (default 5173, bound to 127.0.0.1)

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { isAllowedPath } from "./site-files.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PORT = Number(process.argv[2] || process.env.PORT || 5173);
const HOST = "127.0.0.1";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

async function isFile(p) {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
}

async function isDir(p) {
  try {
    return (await stat(p)).isDirectory();
  } catch {
    return false;
  }
}

async function send(res, status, file) {
  const body = await readFile(file);
  res.writeHead(status, {
    "Content-Type": TYPES[extname(file).toLowerCase()] || "application/octet-stream",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(body);
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${HOST}`);
    let decoded;
    try {
      decoded = decodeURIComponent(url.pathname);
    } catch {
      res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" }).end("Bad request");
      return;
    }
    const target = normalize(join(ROOT, decoded));
    if (!target.startsWith(ROOT.replace(/[\\/]$/, "") + sep) && target !== ROOT.replace(/[\\/]$/, "")) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    // Serve only what the build publishes
    if (!isAllowedPath(decoded)) {
      await send(res, 404, join(ROOT, "404.html"));
      return;
    }
    if (await isFile(target)) {
      await send(res, 200, target);
      return;
    }
    if (await isDir(target)) {
      if (!decoded.endsWith("/")) {
        res.writeHead(301, { Location: decoded + "/" + url.search }).end();
        return;
      }
      const index = join(target, "index.html");
      if (await isFile(index)) {
        await send(res, 200, index);
        return;
      }
    }
    await send(res, 404, join(ROOT, "404.html"));
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Internal server error");
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Serving ${ROOT} at http://${HOST}:${PORT}/`);
});
