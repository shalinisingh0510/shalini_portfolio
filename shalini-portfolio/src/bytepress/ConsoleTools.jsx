import { useEffect, useRef, useState, lazy, Suspense } from "react";
const Terminal = lazy(() =>
  import("./Terminal").catch(() => ({
    default: () => (
      <div className="tip" role="alert">
        Terminal unavailable. Reload the page or{" "}
        <a href="/about">read about Shalini ↗</a>.
      </div>
    ),
  })),
);
function theme(active) {
  document.querySelector('meta[name="theme-color"]').content = active
    ? "#10151e"
    : "#f4f1e9";
}
function Mode({ name, label, children }) {
  const [on, set] = useState(false);
  useEffect(() => {
    const sync = () => {
      const root = document.documentElement;
      try {
        const saved = (
          name === "night" ? localStorage : sessionStorage
        ).getItem("byte-" + name);
        root.classList.toggle(name, saved === "on");
      } catch {
        /* Keep in-memory selection. */
      }
      const active = root.classList.contains(name);
      if (name === "night") theme(active);
      set(active);
    };
    sync();
    window.addEventListener("pageshow", sync);
    return () => window.removeEventListener("pageshow", sync);
  }, [name]);
  function toggle() {
    const active = document.documentElement.classList.toggle(name);
    set(active);
    if (name === "night") theme(active);
    try {
      (name === "night" ? localStorage : sessionStorage).setItem(
        "byte-" + name,
        active ? "on" : "off",
      );
    } catch {
      /* Storage can be disabled. */
    }
  }
  return (
    <button onClick={toggle} aria-pressed={on} title={label} aria-label={label}>
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {children}
      </svg>
    </button>
  );
}
export default function ConsoleTools({ closeMenu }) {
  const modal = useRef(null);
  const [used, set] = useState(false);
  function open() {
    closeMenu();
    set(true);
    modal.current.showModal();
    modal.current.querySelector("input")?.focus();
  }
  useEffect(() => {
    function shortcut(e) {
      if (
        e.key === "\x60" &&
        !e.repeat &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.metaKey &&
        !e.target.closest?.("input,textarea,select,[contenteditable]") &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        document.querySelector(".launch").click();
      }
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);
  return (
    <div className="tools">
      <Mode name="night" label="Dark mode">
        <path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z" />
        <path d="M17 3v5m-2.5-2.5h5" />
      </Mode>
      <Mode name="rain" label="Rain mode">
        <path d="M5 15a4 4 0 0 1 0-8 6.5 6.5 0 0 1 12.5 1.5A3.5 3.5 0 1 1 19 15M9 14l-2 5m7-5-3 8m7-5-1 3" />
      </Mode>
      <button
        className="launch"
        title="Ask about Shalini (backtick)"
        aria-label="Open Shalini’s terminal"
        aria-haspopup="dialog"
        onClick={open}
      >
        <b aria-hidden="true">&gt;_</b>
        <span>Terminal</span>
      </button>
      <dialog
        ref={modal}
        className="shell"
        aria-label="Ask about Shalini"
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
      >
        <div className="shellBar">
          <b>SK</b> shalini@bytepress <span>~/portfolio</span>
          <button
            aria-label="Close terminal"
            onClick={() => modal.current.close()}
          >
            ×
          </button>
        </div>
        {used && (
          <Suspense fallback={<div role="status">Starting terminal…</div>}>
            <Terminal close={() => modal.current.close()} />
          </Suspense>
        )}
      </dialog>
    </div>
  );
}
