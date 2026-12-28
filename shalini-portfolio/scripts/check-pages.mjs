import { readFileSync, existsSync, statSync } from "node:fs";
import process from "node:process";
import assert from "node:assert/strict";
const read = (f) => readFileSync("dist/" + f, "utf8");
const urls = [...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (m) => m[1],
);
const routes = new Set(urls.map((u) => new URL(u).pathname)),
  titles = new Set(),
  descriptions = new Set();
assert.equal(routes.size, urls.length);
const articles = JSON.parse(
  readFileSync("src/bytepress/articles.json", "utf8"),
);
for (const post of articles)
  assert(routes.has("/blog/" + post.slug), post.slug);
for (const route of [
  "/",
  "/about",
  "/resume",
  "/skills",
  "/projects",
  "/blog",
  "/contact",
  "/experience",
  "/dsa",
])
  assert(routes.has(route), route);
assert(
  read("robots.txt").includes(
    "Sitemap: https://www.shalinikumari.in/sitemap.xml",
  ),
);
const links = new Set(["/"]);
const preview = read("index.html").includes('content="noindex,follow"');
if (process.env.VERCEL_ENV === "production")
  assert(!preview, "Preview mode detected in production");
for (const url of urls) {
  const path = new URL(url).pathname,
    html = read(path === "/" ? "index.html" : path.slice(1) + ".html");
  assert(html.includes('<link rel="canonical" href="' + url + '">'), url);
  assert(
    html.includes(
      'name="robots" content="' + (preview ? "noindex" : "index") + ",",
    ),
    url,
  );
  assert.equal(html.match(/<h1\b/g)?.length, 1, path);
  assert(!html.includes("Manisha Singh"), path);
  if (path === "/") {
    assert(!html.includes('nav a href="/resume"'));
    assert(html.includes('href="/resume">Résumé'));
  }
  const data = JSON.parse(
    html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1],
  );
  assert.equal(data.url, url);
  if (path === "/about") {
    assert.equal(data.image, data.mainEntity.image);
    assert.equal(data.primaryImageOfPage.contentUrl, data.image);
    assert(html.includes('<img src="' + new URL(data.image).pathname + '"'));
    assert(
      read("sitemap.xml").includes(
        `<loc>${url}</loc><image:image><image:loc>${data.image}</image:loc>`,
      ),
    );
  }
  assert.equal(new URL(url).origin, "https://www.shalinikumari.in");
  assert.equal(html.match(/rel="canonical"/g)?.length, 1);
  assert(html.includes('property="og:url" content="' + url + '"'));
  assert(html.includes('name="twitter:card" content="summary_large_image"'));
  assert(!html.includes("Preview mode") || preview);
  assert(!html.includes("<form ") || html.includes('<form method="post"'));
  assert.equal(html.match(/<title>/g)?.length, 1);
  assert.equal(data.author.name, "Shalini Kumari");
  if (path !== "/") {
    const crumbs = (data.mainEntityOfPage || data).breadcrumb;
    assert.equal(crumbs.itemListElement.at(-1).item, url);
  }
  if (path.startsWith("/blog/")) {
    assert.equal(data["@type"], "BlogPosting");
    assert(Number.isFinite(Date.parse(data.datePublished)));
    assert(html.includes('class="prose"'));
    assert(
      html.match(/class="prose">([\s\S]*?)<div class="actions"/)?.[1]?.trim()
        .length > 10,
      path + " has no article body",
    );
  }
  if (path === "/blog")
    assert.equal(html.match(/class="issue"/g)?.length, articles.length);
  if (path === "/dsa") assert.equal(html.match(/class="identity"/g)?.length, 4);
  if (path.startsWith("/projects/")) {
    const samples = html.match(/class="trace"/g);
    assert.equal(samples?.length, 4, path);
    const links = new Set(
      html.match(
        /https:\/\/github\.com\/[^"]+\/blob\/[a-f0-9]{40}\/[^"]+#L\d+-L\d+/g,
      ),
    );
    assert.equal(links.size, samples.length, path);
    assert.equal(data["@type"], "SoftwareSourceCode");
    assert(data.codeRepository.startsWith("https://github.com/"));
  }
  assert(!html.includes("undefined | Shalini"));
  assert(existsSync("dist" + new URL(data.image).pathname));
  titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
  descriptions.add(html.match(/name="description" content="([^"]+)"/)[1]);
  for (const [, link] of html.matchAll(/(?:src|href)="(\/[^"#?]*)/g)) {
    if (link !== path) links.add(link);
    assert(
      routes.has(link) ||
        (existsSync("dist" + link) &&
          statSync("dist" + link).isFile() &&
          statSync("dist" + link).size > 0),
      path + " links to " + link,
    );
  }
}
for (const route of routes) assert(links.has(route), "Orphaned page " + route);
assert.equal(titles.size, urls.length);
assert.equal(descriptions.size, urls.length);
assert(read("404.html").includes("noindex"));
console.log(urls.length, "unique pages verified, preview =", preview);
