import { build } from "vite";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { portrait } from "../src/bytepress/portrait.js";
await build({
  build: {
    ssr: "src/render.jsx",
    outDir: "dist/.ssr",
    copyPublicDir: false,
    write: false,
  },
  ssr: { noExternal: ["react-syntax-highlighter"] },
}).then(async (result) => {
  const entry = result.output.find((chunk) => chunk.isEntry);
  await writeFile("node_modules/.bytepress-render.mjs", entry.code);
});
const { paths, render } = await import("../node_modules/.bytepress-render.mjs");
const template = await readFile("dist/index.html", "utf8");
for (const path of [...paths, "/404"]) {
  if (!/^\/(?:[\w-]+(?:\/[\w-]+)?)?$/.test(path)) throw Error(path);
  const target = "dist" + (path === "/" ? "/index" : path) + ".html";
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, render(path, template));
}
const base = "https://www.shalinikumari.in";
await writeFile(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
    paths
      .map((p) => {
        const photo =
          p === "/about"
            ? `<image:image><image:loc>${base}${portrait}</image:loc></image:image>`
            : "";
        return `<url><loc>${base}${p}</loc>${photo}</url>`;
      })
      .join("\n") +
    "\n</urlset>",
);
await writeFile(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + base + "/sitemap.xml\n",
);
console.log(paths.length, "pages plus 404");
