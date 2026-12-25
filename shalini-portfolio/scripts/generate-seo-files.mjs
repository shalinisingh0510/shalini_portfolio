import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { writeFile } from "node:fs/promises";
const {
  VITE_SUPABASE_URL: url,
  VITE_SUPABASE_ANON_KEY: key = process.env
    .VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY,
  SKIP_BLOG_SYNC,
  VERCEL,
} = process.env;
if (SKIP_BLOG_SYNC !== "1" && url && key) {
  const { data, error } = await createClient(url, key)
    .from("blog_posts")
    .select(
      "id,slug,title,excerpt,content,published_at,blog_categories(name,slug)",
    )
    .eq("is_published", true)
    .order("published_at", { ascending: false });
  if (error || !data?.length)
    throw Error(error?.message || "No published articles returned");
  if (
    data.some((p) => !/^[-a-zA-Z0-9_]+$/.test(p.slug)) ||
    new Set(data.map((p) => p.slug)).size !== data.length
  )
    throw Error("Invalid article URLs");
  await writeFile(
    "src/bytepress/articles.json",
    JSON.stringify(data, null, 2) + "\n",
  );
} else if (VERCEL)
  throw Error("Configure the Supabase environment for publishing");
else console.log("Using local published article snapshot");
