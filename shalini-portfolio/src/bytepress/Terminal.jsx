import { useEffect, useRef, useState } from "react";
import { answer } from "./answers";
export default function Terminal({ close }) {
  const [log, set] = useState([]);
  const input = useRef(null),
    output = useRef(null),
    cursor = useRef(0),
    draft = useRef("");
  useEffect(() => {
    input.current.focus();
  }, []);
  useEffect(() => {
    const el = output.current;
    const last = el.querySelector(".exchange:last-child");
    el.scrollTop = last
      ? el.scrollTop +
        last.getBoundingClientRect().top -
        el.getBoundingClientRect().top -
        14
      : 0;
    cursor.current = log.length;
  }, [log]);
  function run(value) {
    const question = value.trim();
    if (!question) return;
    input.current.value = "";
    input.current.focus();
    if (/^clear$/i.test(question)) return set([]);
    if (/^exit$/i.test(question)) return close();
    set((prev) => [...prev.slice(-49), { question, ...answer(question) }]);
  }
  function recall(e) {
    if (!["ArrowUp", "ArrowDown"].includes(e.key) || !log.length) return;
    e.preventDefault();
    if (cursor.current === log.length) draft.current = input.current.value;
    cursor.current = Math.max(
      0,
      Math.min(log.length, cursor.current + (e.key === "ArrowUp" ? -1 : 1)),
    );
    input.current.value = log[cursor.current]?.question ?? draft.current;
  }
  return (
    <>
      <div
        className="transcript"
        ref={output}
        role="log"
        aria-label="Terminal history"
        tabIndex={0}
      >
        <div className="greeting">
          <svg width="56" height="48" viewBox="0 0 56 48" aria-hidden="true">
            <path stroke="#ffbf27" strokeWidth="3" d="M28 5v10" />
            <circle cx="28" cy="5" r="4" fill="#ff7044" />
            <rect y="20" width="56" height="14" fill="#90ceff" rx="6" />
            <rect x="5" y="11" width="46" height="34" rx="11" fill="#ffbf27" />
            <rect x="9" y="14" width="38" height="26" rx="8" fill="#10151e" />
            <path
              stroke="#89f3d4"
              strokeLinecap="round"
              strokeWidth="4"
              d="M19 22v6m18-6v6"
            />
            <path d="M24 31q4 4 8 0" stroke="#89f3d4" fill="none" />
          </svg>
          <div>
            <strong>Hi, I’m Byte.</strong>
            <div>Ask me about Shalini.</div>
          </div>
        </div>
        <div className="tip">
          I search her portfolio on this device. Try “What did Shalini build
          with Python?” or type <b>help</b>.
        </div>
        {log.map(({ question, text, links }, i) => (
          <div className="exchange" key={i}>
            <div>
              <b>guest ~ $</b> {question}
            </div>
            <div className="reply">
              {text}
              {links?.map(([label, url]) => (
                <a key={url} href={url}>
                  {label} ↗
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="suggest">
        {["whoami", "projects", "skills", "experience", "contact"].map((s) => (
          <button key={s} onClick={() => run(s)}>
            {s}
          </button>
        ))}
      </div>
      <form
        className="prompt"
        onSubmit={(e) => {
          e.preventDefault();
          run(input.current.value);
        }}
      >
        <b aria-hidden="true">$</b>
        <input
          ref={input}
          aria-label="Question or command"
          maxLength={240}
          placeholder="Ask about Shalini…"
          onKeyDown={recall}
          autoComplete="off"
          spellCheck="false"
          autoCapitalize="none"
        />
        <button aria-label="Run command">↵</button>
      </form>
    </>
  );
}
