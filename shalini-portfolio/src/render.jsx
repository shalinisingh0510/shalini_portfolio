import { articleTitles } from "./bytepress/titles";
import { renderToString, renderToStaticMarkup } from "react-dom/server";
import App from "./App";
import { portrait } from "./bytepress/portrait";
import ArticleText from "./bytepress/Markdown";
import {
  pages,
  posts,
  work,
  lookup,
  github,
  linked,
} from "./bytepress/content";
export const paths = Object.keys(pages);
const base = "https://www.shalinikumari.in";
const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export function render(path, template) {
  const [kind, label, description, index] = lookup(path);
  const shortTitle =
    kind === "post" ? articleTitles[posts[index].slug] || label : label;
  const title = shortTitle.includes("Shalini Kumari")
    ? shortTitle
    : shortTitle + " | Shalini Kumari";
  const url = base + path,
    image = base + "/byte/share.jpg";
  const post = kind === "post" ? posts[index] : null;
  const html = post
    ? renderToStaticMarkup(<ArticleText text={post.content} />)
    : undefined;
  const author = {
    "@type": "Person",
    "@id": base + "/#shalini",
    name: "Shalini Kumari",
    url: base + "/",
    sameAs: [github, linked],
    jobTitle: "Software Developer",
    image: base + portrait,
  };
  const project = kind === "detail" ? work[index] : null;
  const trail = [
    ["Home", "/"],
    ...(post
      ? [["Writing", "/blog"]]
      : project
        ? [["Projects", "/projects"]]
        : []),
    [label, path],
  ];
  const pageInfo = {
    ...(kind !== "home" && kind !== "missing"
      ? {
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: trail.map(([name, route], i) => ({
              "@type": "ListItem",
              position: i + 1,
              name,
              item: base + route,
            })),
          },
        }
      : {}),
  };
  const schema = {
    "@context": "https://schema.org",
    "@type": post
      ? "BlogPosting"
      : kind === "detail"
        ? "SoftwareSourceCode"
        : kind === "about"
          ? "ProfilePage"
          : kind === "contact"
            ? "ContactPage"
            : ["blog", "projects"].includes(kind)
              ? "CollectionPage"
              : "WebPage",
    name: title,
    description,
    url,
    image,
    author,
    ...(kind === "about"
      ? {
          mainEntity: author,
          image: author.image,
          primaryImageOfPage: {
            "@type": "ImageObject",
            contentUrl: author.image,
            url: author.image,
            width: 899,
            height: 1599,
            caption: "Shalini Kumari, backend and AI developer in Pune, India",
          },
        }
      : {}),
    inLanguage: "en",
    ...(kind === "home"
      ? {
          mainEntity: author,
          isPartOf: {
            "@type": "WebSite",
            name: "Shalini Kumari",
            url: base + "/",
          },
        }
      : {}),
    ...(project
      ? { codeRepository: project.link, keywords: project.tech.join(", ") }
      : {}),
    ...(post
      ? {
          headline: label,
          datePublished: post.published_at,
          articleSection: post.topic,
        }
      : {}),
    ...(post || project
      ? { mainEntityOfPage: { "@type": "WebPage", "@id": url, ...pageInfo } }
      : pageInfo),
  };
  const meta = {
    description,
    robots:
      kind === "missing" || import.meta.env.VITE_PREVIEW === "true"
        ? "noindex,follow"
        : "index,follow,max-image-preview:large",
    "og:title": title,
    "og:description": description,
    "og:url": url,
    "og:type": post ? "article" : "website",
    "og:image": image,
    "og:image:width": "1200",
    "og:image:height": "630",
    "og:image:alt":
      "Shalini Kumari, backend and AI developer, with Byte at the keyboard",
    "og:site_name": "Shalini Kumari",
    ...(post ? { "article:published_time": post.published_at } : {}),
    "twitter:card": "summary_large_image",
    "twitter:title": title,
    "twitter:description": description,
    "twitter:image": image,
  };
  const head = [
    "<title>" + escape(title) + "</title>",
    ...Object.entries(meta).map(
      ([name, val]) =>
        "<meta " +
        (/^(og|article):/.test(name) ? "property" : "name") +
        '="' +
        name +
        '" content="' +
        escape(val) +
        '">',
    ),
    kind === "missing" ? "" : '<link rel="canonical" href="' + url + '">',
    '<script type="application/ld+json">' +
      JSON.stringify(schema).replaceAll("<", "\\u003c") +
      "</script>",
  ].join("\n");
  return template
    .replace("<title>Shalini Kumari</title>", () => head)
    .replace(
      '<div id="root"></div>',
      () =>
        '<div id="root">' +
        renderToString(<App path={path} html={html} />) +
        "</div>",
    );
}
