import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./bytepress/styles.css";
const root = document.getElementById("root");
const path = location.pathname.replace(/\/+$|\/index\.html$/, "") || "/";
if (
  path === "/" &&
  /^#(about|skills|projects|blog|resume|contact)$/.test(location.hash)
) {
  location.replace("/" + location.hash.slice(1) + location.search);
}
const html = root.querySelector(".prose")?.innerHTML;
const page = <App path={path} html={html} />;
if (root.hasChildNodes()) hydrateRoot(root, page);
else createRoot(root).render(page);
import "./bytepress/modes.css";
