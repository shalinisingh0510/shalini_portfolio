import { useEffect, useState } from "react";
import { github, posts } from "./content";
import { dsaProfile } from "../data/dsa";
import sources from "./source.json";

const palettes = ["#ffb928", "#87c8fa", "#ff906e", "#b8aae9", "#83d7b6"];
const topics = [
  "System Design",
  "DSA",
  "Web Development",
  "MERN Stack",
  "Cloud & DevOps",
];
function Print({ type, variant }) {
  return (
    <svg
      className="print"
      viewBox="0 0 160 105"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      aria-hidden="true"
    >
      {Array.from({ length: 8 }, (_, i) => {
        const y = 8 + i * 12,
          delta = variant % 5;
        if (type === 0)
          return (
            <path
              key={i}
              d={`M4 ${y} H${28 + delta * 5} L${68 + i * 3} ${100 - y} H156`}
            />
          );
        if (type === 1)
          return (
            <circle
              key={i}
              cx={54 + i * 7}
              cy={51 + Math.sin(i + delta) * 9}
              r={12 + i * 4}
            />
          );
        if (type === 2)
          return (
            <rect
              key={i}
              width="72"
              height="72"
              rx="12"
              x={8 + i * 10}
              y="16"
              transform={`rotate(${i * (delta + 3)} ${44 + i * 10} 52)`}
            />
          );
        if (type === 3)
          return (
            <ellipse
              key={i}
              cx="80"
              cy="52"
              rx="67"
              ry={13 + delta * 2}
              transform={`rotate(${i * 22.5} 80 52)`}
            />
          );
        return (
          <path
            key={i}
            d={`M0 ${y} Q40 ${y - 56 + delta * 5} 80 ${y} T160 ${y}`}
          />
        );
      })}
    </svg>
  );
}
export function Library({ items }) {
  return (
    <div className="library">
      {items.map((p) => {
        const n = posts.indexOf(p) + 1,
          t = topics.indexOf(p.topic);
        return (
          <a
            className="issue"
            key={p.slug}
            href={"/blog/" + p.slug}
            style={{ "--cover": palettes[t] || palettes[0] }}
          >
            <div className="booklet" aria-hidden="true">
              <div className="paperback">
                <div className="jacket">
                  <b>SK / {String(n).padStart(2, "0")}</b>
                  <Print
                    type={(n - 1) % palettes.length}
                    variant={Math.floor((n - 1) / palettes.length)}
                  />
                  <i>{p.topic}</i>
                </div>
              </div>
            </div>
            <div className="blurb">
              <small>
                {p.topic} · {p.minutes} min
              </small>
              <h2>{p.title}</h2>
              <p>{p.excerpt}</p>
              <span>Read note ↗</span>
            </div>
          </a>
        );
      })}
    </div>
  );
}
const cards = [
  [
    "GeeksforGeeks",
    "Practice by topic",
    "Review algorithms by pattern, from array operations to graph traversal.",
    "/projects/dsa-practice-tracker",
    "See C++ solutions",
    "G∩G",
    4,
  ],
  [
    "LeetCode",
    "Problem solving",
    "Explore my problem history and try a step-by-step example of binary search.",
    "/blog/mastering-binary-search",
    "Read the guide",
    "〈/〉",
    0,
  ],
  [
    "Codeforces",
    "Competitive coding",
    "Browse my contest and rating history. See how I bring platform activity together in one dashboard.",
    "/projects/coding-profile-tracker",
    "Explore the tracker",
    "▂▆▄",
    1,
  ],
  [
    "GitHub",
    "Open source",
    "Explore repositories, pull requests and the code behind my projects.",
    "/projects/open-source-dashboard",
    "See the dashboard",
    "{ }",
    3,
  ],
];
export function Profiles() {
  return (
    <>
      <div className="profiles">
        {cards.map(([platform, title, desc, path, cta, mark, c]) => {
          const entry = dsaProfile.profiles.find(
            (p) => p.platform === platform,
          ) || { link: github, username: github.split("/").pop() };
          return (
            <article
              key={platform}
              className="profile"
              style={{ "--cover": palettes[c] }}
            >
              <a className="identity" href={entry.link}>
                <div className="badge" aria-hidden="true">
                  <b>{mark}</b>
                </div>
                <div>
                  <small>{title}</small>
                  <h3>{platform} ↗</h3>
                  <code>@{entry.username}</code>
                </div>
              </a>
              <p>{desc}</p>
              <a className="more" href={path}>
                {cta} →
              </a>
            </article>
          );
        })}
      </div>
      <div className="actions">
        {dsaProfile.profiles
          .filter((p) => ["LinkedIn", "Instagram"].includes(p.platform))
          .map((p) => (
            <a key={p.platform} href={p.link}>
              {p.platform} ↗
            </a>
          ))}
      </div>
    </>
  );
}
function Rotation({ step }) {
  const [k, set] = useState(2);
  const a = [1, 2, 3, 4, 5],
    left = a.slice(0, 5 - k),
    right = a.slice(5 - k);
  if (step >= 1) left.reverse();
  if (step >= 2) right.reverse();
  const values = left.concat(right);
  if (step === 3) values.reverse();
  return (
    <div className="rotation">
      <label>
        Rotate right by{" "}
        <select value={k} onChange={(e) => set(+e.target.value)}>
          {[1, 2, 3, 4].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <div aria-live="polite" className="array">
        {values.map((v, i) => (
          <b
            key={v}
            style={{
              "--value": v,
              "--move": i - v + 1,
              "--tile": v > 5 - k ? "#ffc437" : "#b4d8ff",
            }}
          >
            {v}
          </b>
        ))}
      </div>
    </div>
  );
}
export function Walkthrough({ project: p, step, select }) {
  const [playing, play] = useState(false);
  const src = sources.find(
    (s) => s.repo === (p.backend || p.link.split("/").pop()),
  );
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => {
      if (step === 3) play(false);
      else select(step + 1);
    }, 6200);
    return () => clearTimeout(id);
  }, [step, playing, select]);
  const choose = (i) => {
    play(false);
    select(i);
  };
  return (
    <div className="walk">
      <div className="section">
        <h2>Inside the code</h2>
        <button
          className="run"
          onClick={() => {
            if (!playing && step === 3) select(0);
            play(!playing);
          }}
        >
          {playing ? "Ⅱ Pause tour" : "▷ Play tour"}
        </button>
      </div>
      <div className="flow">
        {p.path.map((label, i) => (
          <button
            key={label}
            aria-pressed={i === step}
            onClick={() => choose(i)}
          >
            <b>0{i + 1}</b> {label}
          </button>
        ))}
      </div>
      <div className="rail">
        <div style={{ transform: "scaleX(" + (step + 1) / 4 + ")" }} />
      </div>
      {src.repo === "DSA_Learning_And_Practice" && <Rotation step={step} />}
      <div className="explanation" aria-live="polite">
        {p.steps.map((text, i) => {
          const [first, last, code] = src.parts[i];
          const url =
            github +
            "/" +
            src.repo +
            "/blob/" +
            src.sha +
            "/" +
            src.file +
            "#L" +
            first +
            "-L" +
            last;
          return (
            <div className="trace" key={text} hidden={i !== step}>
              <div>
                <small>Step 0{i + 1} / 04</small>
                <h3>{p.path[i]}</h3>
                <p>{text}</p>
                <button
                  className="nextStep"
                  onClick={() => choose((i + 1) % 4)}
                >
                  {i === 3 ? "Start over ↺" : "Next · " + p.path[i + 1] + " →"}
                </button>
              </div>
              <div className="terminal">
                <a href={url}>
                  {src.file.split("/").pop()}{" "}
                  <span>
                    L{first}–{last} ↗
                  </span>
                </a>
                <pre tabIndex={0} aria-label={"Source for " + p.path[i]}>
                  <code>
                    {code.split("\n").map((line, j) => (
                      <span
                        key={j}
                        data-line={first + j}
                        style={{ "--delay": j * 55 + "ms" }}
                      >
                        {line}
                        {"\n"}
                      </span>
                    ))}
                  </code>
                </pre>
                <a href={url}>
                  View on GitHub ↗ <span>{src.sha.slice(0, 7)}</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
