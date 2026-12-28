import { ProjectList } from "./Explorer";
import { useState } from "react";
import Stage from "./Stage";
import { work, history, stack, github, linked, email, posts } from "./content";
import { Profiles, Walkthrough } from "./Showcase";
import { portrait } from "./portrait";
const digits = (i) => String(i + 1).padStart(2, "0");
function Section({ title, href, children }) {
  return (
    <div className="section">
      <h2>{title}</h2>
      {href && <a href={href}>{children} ↗</a>}
    </div>
  );
}
function Socials() {
  return (
    <div className="actions">
      <a href={github}>GitHub ↗</a>
      <a href={linked}>LinkedIn ↗</a>
    </div>
  );
}
export function Home() {
  return (
    <>
      <section className="hero">
        <div className="intro">
          <small>Backend & AI developer</small>
          <h1>
            SHALINI
            <br /> KUMARI<span aria-hidden="true">_</span>
          </h1>
          <p>
            I build APIs that stay responsive when services fail, and search
            tools that combine keywords with meaning.
          </p>
          <div className="actions">
            <a className="cta" href="/projects">
              View projects ↵
            </a>
            <a href="/resume">Résumé ↗</a>
          </div>
        </div>
        <Stage kind="home" />
      </section>
      <div className="stats">
        <div>
          <strong>1,000+</strong> DSA problems solved
        </div>
        <div>
          <strong>20+</strong> merged pull requests
        </div>
        <div>
          <strong>AIR 670</strong> TCS CodeVita
        </div>
      </div>
      <Section title="Selected projects" href="/projects">
        All projects
      </Section>
      <ProjectList items={work.slice(0, 3)} />
      <Section title="Engineering notes" href="/blog">
        All writing
      </Section>
      {posts.slice(0, 3).map((a) => (
        <a className="row" href={"/blog/" + a.slug} key={a.slug}>
          <b>✳</b>
          <div>
            <small>{a.topic}</small>
            <h3>{a.title}</h3>
          </div>
          <span>↗</span>
        </a>
      ))}
    </>
  );
}
export function About() {
  const [shot, setShot] = useState(false);
  return (
    <>
      <section>
        <div>
          <figure className="byline">
            <a href={portrait} aria-label="Open Shalini Kumari’s full portrait">
              <span className="crop">
                <img
                  src={portrait}
                  width="899"
                  height="1599"
                  decoding="async"
                  alt="Portrait of Shalini Kumari"
                />
              </span>
            </a>
            <figcaption>
              <strong>Shalini Kumari</strong>
              <small>About / Pune, India</small>
            </figcaption>
          </figure>
          <h1>Hi, I’m Shalini.</h1>
          <p>
            I study electronics and telecommunication engineering at Alard
            College of Engineering & Management. My software work focuses on
            backend engineering, distributed systems and AI.
          </p>
          <p>
            I like problems that surface when something goes wrong. What happens
            if one of seven APIs times out? How do you prevent a retry from
            saving the same record twice?
          </p>
          <Socials />
        </div>
        <div className="camera">
          <Stage
            kind="about"
            onPlay={() => setShot(!shot)}
            action={shot ? "Put photo away" : "Take a photo"}
          />
          {shot && (
            <button
              className="snapshot"
              aria-label="Put photo away"
              onClick={() => setShot(false)}
            >
              <span className="crop">
                <img src={portrait} alt="Shalini Kumari" />
              </span>
              Pune, India
            </button>
          )}
        </div>
      </section>
      <Section title="Beyond the code" href="/experience">
        Experience
      </Section>
      <div className="pair">
        <div>
          <h3>Open source</h3>
          <p>
            I’ve contributed more than 20 merged pull requests across eight
            repositories, including work on pagination and international phone
            numbers.
          </p>
          <a href="https://github.com/search?q=is%3Apr+is%3Amerged+author%3Ashalinisingh0510&type=pullrequests">
            Merged pull requests ↗
          </a>
        </div>
        <div>
          <h3>Competitive programming</h3>
          <p>
            I’ve solved over 1,000 problems, earned a Codeforces rating above
            1,400 and placed 670th in India in TCS CodeVita Season 13.
          </p>
          <a href="/dsa">Explore algorithms ↗</a>
        </div>
      </div>
    </>
  );
}
export function Projects() {
  const [i, set] = useState(0),
    p = work[i];
  return (
    <>
      <section>
        <div>
          <small>
            Projects / {digits(i)} of {digits(work.length - 1)}
          </small>
          <h1 aria-live="polite" key={p.slug}>
            <span className="sr-only">
              Software projects by Shalini Kumari ·{" "}
            </span>
            {p.title}
          </h1>
          <p>{p.summary}</p>
          <div className="actions">
            <a className="cta" href={"/projects/" + p.slug}>
              Explore project ↗
            </a>
            <button onClick={() => set((i + work.length - 1) % work.length)}>
              ← Previous
            </button>
          </div>
        </div>
        <Stage
          kind="projects"
          selection={i}
          onPlay={() => set((i + 1) % work.length)}
        />
      </section>
      <Section title="All projects" />
      <ProjectList items={work} filterable />
    </>
  );
}
export function Detail({ index }) {
  const p = work[index],
    next = work[(index + 1) % work.length],
    [step, set] = useState(0);
  return (
    <>
      <section>
        <div>
          <a href="/projects">← Projects</a>
          <h1>{p.title}</h1>
          <p>{p.summary}</p>
          <div className="actions">
            <a className="cta" href={p.link}>
              {p.backend ? "Frontend" : "Source code"} ↗
            </a>
            {p.backend && <a href={github + "/" + p.backend}>Backend ↗</a>}
            {p.liveLink && <a href={p.liveLink}>Live site ↗</a>}
          </div>
        </div>
        <Stage
          kind="detail"
          selection={{ index, step, path: p.path }}
          signal={step + 1}
          action="Next stage"
          onPlay={() => set((step + 1) % 4)}
        />
      </section>
      <div className="tags">
        {p.tech.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <Walkthrough project={p} step={step} select={set} />
      <div className="pair">
        <div>
          <h2>Outcome</h2>
          <p>{p.result}</p>
        </div>
        <div>
          <h2>Implementation</h2>
          <p>{p.note}</p>
        </div>
      </div>
      {p.slug === "dsa-practice-tracker" && (
        <a href="/dsa">Run binary search ↗</a>
      )}
      <Section title="Next project" href={"/projects/" + next.slug}>
        {next.title}
      </Section>
    </>
  );
}
export function Skills() {
  const [layer, set] = useState(1);
  return (
    <>
      <section>
        <div>
          <small>Stack explorer</small>
          <h1>Skills</h1>
          <div className="tabs">
            {stack.map(([n], j) => (
              <button key={n} aria-pressed={j === layer} onClick={() => set(j)}>
                {n}
              </button>
            ))}
          </div>
          {stack.map(([name, tools, desc, i], j) => (
            <div className="skill-group" key={name} hidden={layer !== j}>
              <h2 className="level">{name}</h2>
              <p>{desc}</p>
              <div className="tags">
                {tools.split(", ").map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
              <a href={"/projects/" + work[i].slug}>See {work[i].title} ↗</a>
            </div>
          ))}
        </div>
        <Stage kind="skills" selection={layer} />
      </section>
      <Section title="Foundations" />
      <p>
        C++, SQL, Python, data structures, algorithms, object-oriented
        programming, operating systems, networks and database management.
      </p>
      <a href="/dsa">Try the algorithm visualizer ↗</a>
    </>
  );
}
export function Experience() {
  const [i, set] = useState(history.length - 1);
  return (
    <>
      <section>
        <div>
          <small>Experience / {history[i][0]}</small>
          <h1 aria-live="polite">
            <span className="sr-only">Engineering experience · </span>
            {history[i][1]}
          </h1>
          <p>{history[i][2]}</p>
          <a href="/resume">Full résumé ↗</a>
        </div>
        <Stage
          kind="experience"
          selection={i}
          onPlay={() => set((i + 1) % history.length)}
        />
      </section>
      <Section title="Timeline" />
      <ol className="timeline">
        {history
          .map(([date, title, desc], j) => (
            <li key={title}>
              <button
                aria-pressed={j === i}
                onClick={() => {
                  set(j);
                  window.scrollTo(0, 0);
                }}
              >
                {date} ↗
              </button>
              <h3>{title}</h3>
              <p>{desc}</p>
            </li>
          ))
          .reverse()}
      </ol>
    </>
  );
}
const nums = [2, 5, 8, 11, 14, 18, 23];
export function Dsa() {
  const [target, pick] = useState(18),
    [count, set] = useState(0);
  let lo = 0,
    hi = 6,
    mid = 3,
    found = false;
  for (let j = 0; j < count; j++) {
    if (nums[mid] === target) {
      found = true;
      break;
    }
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
    mid = Math.floor((lo + hi) / 2);
  }
  return (
    <>
      <section>
        <div>
          <small>Algorithms / O(log n)</small>
          <h1>Binary search</h1>
          <p>
            Pick a number. Each comparison keeps the half of the sorted array
            that can still contain it.
          </p>
          <label>
            Find{" "}
            <select
              value={target}
              onChange={(e) => {
                pick(+e.target.value);
                set(0);
              }}
            >
              {nums.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <p aria-live="polite">
            {found
              ? "Found " +
                target +
                " at index " +
                mid +
                " in " +
                count +
                (count === 1 ? " comparison." : " comparisons.")
              : "Compare " +
                target +
                " with " +
                nums[mid] +
                ". Remaining range [" +
                lo +
                ", " +
                hi +
                "]."}
          </p>
          <button onClick={() => set(0)}>Reset ↺</button>
        </div>
        <Stage
          kind="dsa"
          selection={{ lo, hi, mid }}
          onPlay={() => set(found ? 0 : count + 1)}
          action={found ? "Run again" : "Next comparison"}
        />
      </section>
      <Section title="Profiles" href="/blog/mastering-binary-search">
        Read the guide
      </Section>
      <Profiles />
    </>
  );
}
export function Resume() {
  return (
    <>
      <section>
        <div>
          <small>Résumé / Pune, India</small>
          <h1>Shalini Kumari</h1>
          <p>
            Software developer specializing in backend engineering, distributed
            systems and AI. My work includes concurrent aggregation services and
            hybrid retrieval pipelines.
          </p>
          <div className="actions">
            <a href="/resume.pdf" className="cta" download="Shalini-Kumari.pdf">
              Download PDF ↓
            </a>
            <a href="/resume.pdf">Open PDF ↗</a>
          </div>
          <a href={"mailto:" + email}>{email}</a>
          <Socials />
        </div>
        <Stage kind="resume" />
      </section>
      <article className="cv">
        <h2>Experience</h2>
        {[5, 2, 1].map((j) => (
          <div key={j}>
            <h3>
              {history[j][1]} · {history[j][0]}
            </h3>
            <p>{history[j][2]}</p>
          </div>
        ))}
        <h2>Technical skills</h2>
        {stack.map(([n, v]) => (
          <p key={n}>
            <strong>{n} · </strong>
            {v}
          </p>
        ))}
        <p>
          C++, SQL, algorithms, object-oriented programming, networks and
          operating systems.
        </p>
        <h2>Projects</h2>
        {work.slice(0, 2).map((p) => (
          <div key={p.slug}>
            <a href={"/projects/" + p.slug}>{p.title} ↗</a>
            <p>
              {p.summary}{" "}
              {p.slug === "sakhi-ai"
                ? "In my résumé benchmarks, hybrid search improved Recall@5 by 25% over vector search alone. With 500 concurrent virtual users, p95 latency stayed below 200 ms. The cache hit rate reached 90%, reducing database queries by 60%."
                : "My résumé reports 65% lower latency than sequential fetching and 85% test coverage of core API modules."}
            </p>
          </div>
        ))}
        <h2>Achievements</h2>
        <p>
          20+ merged pull requests across eight repositories. TCS CodeVita
          Season 13 AIR 670. 1,000+ DSA problems solved. Codeforces rating above
          1,400. {history[3][1]} — {history[3][2]}
        </p>
        <h2>Education</h2>
        <p>
          {history[0][1]}, SPPU · {history[0][0]}
          <br />
          {history[0][2]}
        </p>
      </article>
    </>
  );
}
export function Missing() {
  return (
    <section>
      <div>
        <small>Error 404</small>
        <h1>Missing key.</h1>
        <p>Byte couldn’t find that page.</p>
        <a className="cta" href="/">
          Back to home ↵
        </a>
      </div>
      <Stage kind="missing" />
    </section>
  );
}
