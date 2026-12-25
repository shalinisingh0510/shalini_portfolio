import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import process from "node:process";
import { readFileSync } from "node:fs";

// The browser needs article summaries for navigation. Only the article renderer
// and the full-text search on Writing need the full archive.
export default defineConfig({
  define:
    process.env.VERCEL_ENV === "preview"
      ? { "import.meta.env.VITE_PREVIEW": JSON.stringify("true") }
      : {},
  plugins: [
    react(),
    {
      name: "article-index",
      resolveId(id) {
        if (id === "virtual:article-index") return "\0" + id;
      },
      load(id, options) {
        if (id !== "\0virtual:article-index") return;
        const file = new URL("./src/bytepress/articles.json", import.meta.url);
        this.addWatchFile(file.pathname);
        const items = JSON.parse(readFileSync(file, "utf8")).map(
          ({ content, ...post }) => ({
            ...post,
            ...(options?.ssr ? { content } : {}),
            excerpt: post.excerpt || content.slice(0, 155),
            minutes: Math.max(
              1,
              Math.ceil(content.trim().split(/\s+/).length / 210),
            ),
          }),
        );
        return "export default " + JSON.stringify(items);
      },
    },
  ],
});
