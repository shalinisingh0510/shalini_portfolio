import ConsoleTools from "./bytepress/ConsoleTools";
import { Finder } from "./bytepress/Explorer";
import { useState, useRef, useEffect } from "react";
import {
  Home,
  About,
  Projects,
  Detail,
  Skills,
  Dsa,
  Experience,
  Resume,
  Missing,
} from "./bytepress/Pages";
import { Contact, Blog, Post } from "./bytepress/Writing";
import { lookup, github, linked } from "./bytepress/content";
const screens = {
  home: Home,
  about: About,
  projects: Projects,
  detail: Detail,
  skills: Skills,
  experience: Experience,
  dsa: Dsa,
  resume: Resume,
  blog: Blog,
  post: Post,
  contact: Contact,
  missing: Missing,
};
const links = {
  projects: "Work",
  about: "About",
  skills: "Skills",
  experience: "Experience",
  dsa: "DSA",
  blog: "Writing",
  resume: "Résumé",
};
export default function App({ path, html }) {
  const [open, set] = useState(false);
  const menu = useRef(null);
  useEffect(() => {
    if (!open) return;
    const dismiss = (e) => {
      if (e.key === "Escape") {
        set(false);
        menu.current.focus();
      }
    };
    const outside = (e) => {
      if (!e.target.closest("header")) set(false);
    };
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  const [kind, , , index] = lookup(path),
    Page = screens[kind];
  return (
    <div className={"page " + kind}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header id="top">
        <a className="brand" href="/">
          <b>SK</b>Shalini.dev
        </a>
        <button
          className="menu"
          ref={menu}
          aria-controls="nav"
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          {open ? "Close ×" : "Menu +"}
        </button>
        <nav id="nav" className={open ? "open" : ""}>
          {Object.entries(links).map(([key, name]) => (
            <a
              key={key}
              aria-current={path.split("/")[1] === key ? "page" : undefined}
              href={"/" + key}
            >
              {name}
            </a>
          ))}
          <a className="mobileContact" href="/contact">
            Get in touch ↗
          </a>
        </nav>
        <Finder closeMenu={() => set(false)} />
        <ConsoleTools closeMenu={() => set(false)} />
        <a
          href="/contact"
          aria-current={path === "/contact" ? "page" : undefined}
          className="contactLink"
        >
          Get in touch ↗
        </a>
      </header>
      <main id="main">
        <Page index={index} html={html} />
      </main>
      <footer>
        <a href="/">Shalini Kumari</a>
        <a href="#top">Back to top ↑</a>
        <a href={github}>GitHub ↗</a>
        <a href={linked}>LinkedIn ↗</a>
        <a href="/contact">Contact ↗</a>
      </footer>
    </div>
  );
}
