import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
const read = (f) => readFileSync("dist/" + f, "utf8");
const urls = [...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (m) => m[1],
);
const routes = new Set(urls.map((u) => new URL(u).pathname)),
  titles = new Set(),
  descriptions = new Set();
assert.equal(routes.size, urls.length);
const preview = read("index.html").includes('content="noindex,follow"');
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
  const data = JSON.parse(
    html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1],
  );
  assert.equal(data.url, url);
  assert.equal(data.author.name, "Shalini Kumari");
  if (path !== "/") {
    const crumbs = (data.mainEntityOfPage || data).breadcrumb;
    assert.equal(crumbs.itemListElement.at(-1).item, url);
  }
  if (path.startsWith("/blog/")) {
    assert.equal(data["@type"], "BlogPosting");
    assert(Number.isFinite(Date.parse(data.datePublished)));
    assert(html.includes('class="prose"'));
  }
  if (path.startsWith("/projects/")) {
    assert.equal(data["@type"], "SoftwareSourceCode");
    assert(data.codeRepository.startsWith("https://github.com/"));
  }
  assert(!html.includes("undefined | Shalini"));
  assert(existsSync("dist" + new URL(data.image).pathname));
  titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
  descriptions.add(html.match(/name="description" content="([^"]+)"/)[1]);
  for (const [, link] of html.matchAll(/(?:src|href)="(\/[^"#?]*)/g)) {
    assert(
      routes.has(link) || existsSync("dist" + link),
      path + " links to " + link,
    );
  }
}
assert.equal(titles.size, urls.length);
assert.equal(descriptions.size, urls.length);
assert(read("404.html").includes("noindex"));
console.log(urls.length, "unique pages verified, preview =", preview);
