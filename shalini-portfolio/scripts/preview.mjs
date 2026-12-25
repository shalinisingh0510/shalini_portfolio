import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".pdf": "application/pdf",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".ttf": "font/ttf",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".ico": "image/x-icon",
};
const port = Number(process.env.PORT || 5821);
createServer(async (req, res) => {
  res.setHeader("X-Robots-Tag", "noindex");
  if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
  const path = req.url.split("?")[0];
  if (!/^\/(?:[\w-]+\/)*[\w.-]*$/.test(path) || path.includes(".."))
    return res.writeHead(400).end();
  if (path !== "/" && /\/+$|\.html$/.test(path))
    return res
      .writeHead(308, {
        Location: path.replace(/\/index\.html$|\.html$|\/$/, "") || "/",
      })
      .end();
  const file =
    path === "/" ? "/index.html" : extname(path) ? path : path + ".html";
  try {
    const body = await readFile("dist" + file);
    res
      .writeHead(path === "/404" ? 404 : 200, {
        "Content-Type": mime[extname(file)] || "application/octet-stream",
      })
      .end(body);
  } catch {
    res
      .writeHead(404, { "Content-Type": mime[".html"] })
      .end(await readFile("dist/404.html").catch(() => "Not found"));
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Bytepress at http://127.0.0.1:" + port),
);
