import { useEffect, useRef, useState } from "react";
import { pages, work, posts } from "./content";

const keys = [
  [
    "#f8c0ac",
    "#ef5635",
    "M12 38H26L32 19L41 54L48 32L53 38H63 M37 63C30 57 7 42 7 27C7 10 25 5 37 19C49 5 67 10 67 27C67 42 44 58 37 63Z",
  ],
  ["#b4c9fa", "#385ece", "M10 61H65 M14 50V38 M30 50V24 M46 50V32 M62 50V12"],
  [
    "#ffe2a2",
    "#ffbf27",
    "M37 6L66 36L37 66L8 36Z M29 47V37Q29 30 36 30H48 M42 24L48 30L42 36",
  ],
  [
    "#abe1ce",
    "#27836e",
    "M22 22V52 M22 46C22 29 53 44 53 24 M15 15a7 7 0 1 0 14 0a7 7 0 1 0 -14 0 M15 59a7 7 0 1 0 14 0a7 7 0 1 0 -14 0 M46 17a7 7 0 1 0 14 0a7 7 0 1 0 -14 0",
  ],
  [
    "#f9d59c",
    "#ff9936",
    "M8 16H66V58H8Z M9 17L37 40L65 17 M8 56L26 32 M66 56L48 32",
  ],
  [
    "#d6ccfc",
    "#8461ce",
    "M17 6H45L59 20V66H17Z M45 7V21H58 M27 32H48 M27 43H48 M27 54H37",
  ],
  [
    "#f5c9d9",
    "#c74370",
    "M38 7Q38 35 66 36Q38 38 38 65Q36 38 9 36Q36 35 38 7Z M12 8V22 M5 15H19",
  ],
  [
    "#c0d9ed",
    "#236c9d",
    "M8 19H28V38H8Z M46 19H66V38H46Z M27 50H47V69H27Z M18 38V44H56V38 M37 44V50",
  ],
  ["#ffe2a2", "#ffbf27", "M22 21L7 36L22 51 M52 21L67 36L52 51 M43 12L31 60"],
];
const categories = [
  "AI & search",
  "Analytics",
  "Learning",
  "Analytics",
  "AI & search",
  "AI & search",
  "Marketplace",
  "Learning",
  "Web",
];
function tilt(e) {
  const el = e.currentTarget,
    b = el.getBoundingClientRect();
  el.style.setProperty(
    "--pitch",
    14 - (20 * (e.clientY - b.top)) / b.height + "deg",
  );
  el.style.setProperty(
    "--yaw",
    (28 * (e.clientX - b.left)) / b.width - 14 + "deg",
  );
}
export function ProjectList({ items, filterable = false }) {
  const [filter, set] = useState("All");
  return (
    <>
      {filterable && (
        <div className="tabs" aria-label="Filter projects" role="group">
          {["All", ...new Set(categories)].map((f) => (
            <button key={f} aria-pressed={filter === f} onClick={() => set(f)}>
              {f}
            </button>
          ))}
        </div>
      )}
      <div className="collection">
        {items.map((p) => {
          const i = work.indexOf(p),
            [bg, color, path] = keys[i];
          if (filter !== "All" && categories[i] !== filter) return null;
          return (
            <a
              key={p.slug}
              className="case"
              href={"/projects/" + p.slug}
              style={{ "--wash": bg, "--cap": color }}
              onPointerMove={tilt}
              onPointerLeave={(e) => {
                e.currentTarget.style.removeProperty("--pitch");
                e.currentTarget.style.removeProperty("--yaw");
              }}
            >
              <div className="display" aria-hidden="true">
                <em>
                  0{i + 1} / {categories[i]}
                </em>
                <div className="cap">
                  <div>
                    <svg
                      viewBox="0 0 74 74"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={i === 1 ? 7 : 4.4}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d={path} />
                    </svg>
                  </div>
                </div>
              </div>
              <h3>
                {p.title} <span aria-hidden="true">↗</span>
              </h3>
              <p>{p.summary}</p>
              <div className="tech">{p.tech.slice(0, 3).join(" · ")}</div>
            </a>
          );
        })}
      </div>
    </>
  );
}
const entries = Object.entries(pages).map(([url, [kind, title, , i]]) => ({
  url,
  title: url === "/" ? "Home" : title,
  group: kind === "detail" ? "Project" : kind === "post" ? "Article" : "Page",
  terms: [
    url,
    title,
    ...(kind === "detail" ? work[i].tech : []),
    kind === "post" ? posts[i].topic : "",
    url === "/"
      ? "home"
      : url === "/resume"
        ? "cv pdf"
        : url === "/projects"
          ? "work"
          : url === "/blog"
            ? "writing"
            : "",
  ]
    .join(" ")
    .toLowerCase(),
}));
const normalize = (s) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
export function Finder({ closeMenu }) {
  const dialog = useRef(null),
    field = useRef(null),
    [query, set] = useState(""),
    [open, show] = useState(false);
  useEffect(() => {
    if (open) {
      dialog.current.showModal();
      field.current.focus();
    }
  }, [open]);
  const results = !open
    ? []
    : entries.filter((e) =>
        normalize(query.trim())
          .split(/\s+/)
          .every((w) => normalize(e.terms).includes(w)),
      );
  useEffect(() => {
    const shortcut = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current.open) dialog.current.close();
        else if (!document.querySelector("dialog[open]"))
          document.querySelector(".find").click();
      }
    };
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);
  return (
    <>
      <button
        className="find"
        aria-label="Search portfolio"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+k Meta+k"
        onClick={() => {
          closeMenu();
          show(true);
        }}
      >
        <svg
          width="21"
          height="21"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="7" />
          <path d="M15 15L22 22" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        aria-label="Search portfolio"
        onClose={() => {
          show(false);
          set("");
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target === field.current && results[0]) {
            e.preventDefault();
            dialog.current.querySelector("a").click();
          }
          if (["ArrowUp", "ArrowDown"].includes(e.key)) {
            const choices = [
              field.current,
              ...dialog.current.querySelectorAll("a"),
            ];
            const i = choices.indexOf(document.activeElement);
            e.preventDefault();
            choices[
              (i + (e.key === "ArrowDown" ? 1 : -1) + choices.length) %
                choices.length
            ].focus();
          }
        }}
      >
        {open && (
          <div className="finder">
            <div>
              <input
                type="search"
                ref={field}
                aria-label="Search pages, projects and articles"
                placeholder="Search projects, skills or writing"
                value={query}
                onChange={(e) => {
                  set(e.target.value);
                  dialog.current.querySelector(".matches").scrollTop = 0;
                }}
              />
              <button
                onClick={() => dialog.current.close()}
                aria-label="Close search"
              >
                Esc ×
              </button>
            </div>
            <div className="matches">
              {results.map((r) => (
                <a key={r.url} href={r.url}>
                  <small>{r.group}</small>
                  {r.title}
                  <span>↵</span>
                </a>
              ))}
              {!results.length && <p>No matches. Try Python, React or DSA.</p>}
            </div>
            <div className="hint" role="status">
              {results.length} results · ↑ ↓ Navigate · Enter to open
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
