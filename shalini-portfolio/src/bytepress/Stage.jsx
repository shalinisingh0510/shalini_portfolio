import { useRef, useState, useEffect } from "react";
const labels = {
  home: "Wave to Byte",
  about: "Take a photo",
  projects: "Next cartridge",
  detail: "Run demo",
  skills: "Compress switch",
  experience: "Next milestone",
  dsa: "Step through",
  blog: "Type a line",
  post: "Turn page",
  resume: "Print again",
  contact: "Lift envelope",
  missing: "Find the key",
};
function savedPause() {
  try {
    return sessionStorage.getItem("byte-paused") === "true";
  } catch {
    return false;
  }
}
export default function Stage({
  kind,
  selection = 0,
  onPlay,
  action,
  signal = 0,
}) {
  const host = useRef(null),
    model = useRef(null),
    [paused, setPaused] = useState(false),
    [status, setStatus] = useState("loading");
  const initial = useRef(selection);
  useEffect(() => {
    const el = host.current;
    let dead = false;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setPaused(motion.matches || savedPause());
    preference();
    document.documentElement.classList.toggle("still", savedPause());
    motion.addEventListener("change", preference);
    import("./scene.js")
      .then(({ mountScene }) => {
        if (dead) return;
        model.current = mountScene(el, kind, initial.current);
        model.current.pause(motion.matches || savedPause());
        const canvas = el.querySelector("canvas");
        canvas?.addEventListener("webglcontextrestored", () => {
          if (!dead) setStatus("live");
        });
        canvas?.addEventListener("webglcontextlost", () => {
          if (!dead) {
            model.current?.pause(true);
            setStatus("still");
          }
        });
        setStatus("live");
      })
      .catch(() => {
        if (!dead) setStatus("still");
      });
    return () => {
      dead = true;
      motion.removeEventListener("change", preference);
      model.current?.dispose();
      model.current = null;
    };
  }, [kind]);
  useEffect(() => {
    model.current?.pause(paused || status === "still");
    model.current?.select(selection);
  }, [paused, selection, status]);
  useEffect(() => {
    if (signal) model.current?.trigger();
  }, [signal]);
  useEffect(() => {
    const el = host.current,
      trigger = () => onPlay?.();
    const type = (e) => {
      if (
        kind === "home" &&
        !e.target.closest?.("dialog,input,textarea,select,[contenteditable]") &&
        !e.metaKey &&
        !e.altKey &&
        !e.ctrlKey &&
        !e.repeat &&
        ["s", "k"].includes(e.key.toLowerCase())
      )
        model.current?.trigger(e.key.toLowerCase() === "s" ? 5 : 6);
    };
    el.addEventListener("modeltap", trigger);
    document.addEventListener("keydown", type);
    return () => {
      el.removeEventListener("modeltap", trigger);
      document.removeEventListener("keydown", type);
    };
  }, [onPlay, kind]);
  const play = () => {
    model.current?.trigger();
    onPlay?.();
  };
  return (
    <div className="studio">
      <div className="viewport">
        <img
          className="poster"
          width="680"
          height="680"
          src={"/byte/" + kind + ".webp"}
          alt=""
          hidden={status === "live"}
        />
        <div className="stage" ref={host} aria-hidden="true" />
      </div>
      <div className="controls">
        {kind === "home" && status === "live" && (
          <span>
            Drag to rotate · Tap or type <kbd>S</kbd> <kbd>K</kbd>
          </span>
        )}
        {(onPlay || status === "live") && (
          <button className="key" onClick={play}>
            {action || labels[kind]} ✳
          </button>
        )}
        {status === "live" && (
          <button
            className="pause"
            onClick={() => {
              try {
                sessionStorage.setItem("byte-paused", String(!paused));
              } catch {
                /* Session storage may be disabled. */
              }
              document.documentElement.classList.toggle("still", !paused);
              setPaused(!paused);
            }}
          >
            {paused ? "▷ Play" : "Ⅱ Pause"}
          </button>
        )}
      </div>
    </div>
  );
}
