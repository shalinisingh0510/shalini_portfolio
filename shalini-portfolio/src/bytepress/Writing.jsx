import { useState, useEffect, lazy, Suspense } from "react";
import { posts, linked, github, email } from "./content";
import Stage from "./Stage";
const Markdown = import.meta.env.DEV
  ? lazy(async () => {
      const [{ default: Article }, { default: articles }] = await Promise.all([
        import("./Markdown"),
        import("./articles.json"),
      ]);
      return {
        default: ({ index }) => <Article text={articles[index].content} />,
      };
    })
  : null;
const preview = import.meta.env.DEV || import.meta.env.VITE_PREVIEW === "true";
const database = preview ? null : () => import("../services/supabaseClient");
const service = preview ? null : () => import("../services/blogService");
const canonicalLink = () =>
  document.querySelector('link[rel="canonical"]')?.href || location.href;
const topics = ["All", ...new Set(posts.map((p) => p.topic))];
function Submit({ type, onDone }) {
  const [status, report] = useState(""),
    [busy, pending] = useState(false);
  const message = type === "message",
    newsletter = type === "newsletter";
  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(
      Array.from(new FormData(form), ([k, v]) => [k, v.trim()]),
    );
    if (data.website || busy) return;
    if (message && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(data.email))
      return report("Please enter a complete email address.");
    if (
      !newsletter &&
      (data.name.length < 2 || data.message.length < (message ? 10 : 2))
    )
      return report("Enter your name and a message.");
    pending(true);
    report("");
    try {
      if (preview) {
        report("Preview only. Nothing was sent or saved.");
        if (message) onDone?.();
        return;
      }
      if (message) {
        const { supabase } = await database();
        const { error } = await supabase.from("contact_messages").insert({
          name: data.name,
          email: data.email,
          message: data.message,
        });
        if (error) throw error;
        const delivered = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
          signal: AbortSignal.timeout?.(12000),
        })
          .then((response) => response.ok)
          .catch(() => false);
        report(
          delivered
            ? "Thank you. Your message was saved and emailed."
            : "Your message was saved, but email delivery could not be confirmed. You can also reach me at " +
                email,
        );
        onDone?.();
      } else if (newsletter) {
        const result = await (
          await service()
        ).subscribeToNewsletter(data.email);
        if (!result.success) return report(result.error);
        report("Thanks for subscribing.");
      } else {
        await onDone(data);
        report("Comment added.");
      }
      form.reset();
    } catch {
      report("Unable to save. Please try again later.");
    } finally {
      pending(false);
    }
  }
  return (
    <form method="post" onSubmit={send}>
      {preview && (
        <p className="notice">Preview mode · Submissions are disabled</p>
      )}
      {!newsletter && (
        <label>
          Your name
          <input
            autoComplete="name"
            name="name"
            required
            minLength="2"
            maxLength={message ? 120 : 100}
          />
        </label>
      )}
      {(message || newsletter) && (
        <label>
          Email address
          <input
            type="email"
            autoComplete="email"
            name="email"
            maxLength="160"
            required
          />
        </label>
      )}
      <input name="website" hidden autoComplete="off" tabIndex="-1" />
      {!newsletter && (
        <label>
          {message ? "Message" : "Comment"}
          <textarea
            name="message"
            rows={message ? 5 : 3}
            minLength={message ? 10 : 2}
            maxLength={message ? 5000 : 2000}
            required
          />
        </label>
      )}
      <button disabled={busy} className="cta">
        {busy
          ? "Saving…"
          : newsletter
            ? "Subscribe ↗"
            : message
              ? "Send message ↵"
              : "Post comment ↵"}
      </button>
      <p role="status">{status}</p>
    </form>
  );
}
export function Contact() {
  const [n, set] = useState(0);
  return (
    <>
      <section>
        <div>
          <small>Contact / Pune, India</small>
          <h1>Get in touch.</h1>
          <p>
            Have a backend role in mind or a question about a project? Send me a
            note.
          </p>
          <a href={"mailto:" + email}>{email} ↗</a>
          <div className="actions">
            <a href={github}>GitHub ↗</a>
            <a href={linked}>LinkedIn ↗</a>
          </div>
        </div>
        <Stage kind="contact" signal={n} />
      </section>
      <div className="pair">
        <h2>Write a message</h2>
        <Submit type="message" onDone={() => set(n + 1)} />
      </div>
    </>
  );
}
export function Blog() {
  const [topic, set] = useState("All"),
    [q, search] = useState("");
  const [bodies, load] = useState(null);
  const [unavailable, fail] = useState(false);
  useEffect(() => {
    if (import.meta.env.SSR || !q.trim() || bodies || unavailable) return;
    import("./articles.json")
      .then(({ default: items }) => load(items.map((p) => p.content)))
      .catch(() => fail(true));
  }, [q, bodies, unavailable]);
  const filtered = posts.filter(
    (p, i) =>
      (topic === "All" || topic === p.topic) &&
      [p.title, p.topic, p.excerpt, bodies?.[i]]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <section className="short">
        <div>
          <small>Writing / {posts.length} articles</small>
          <h1>Engineering notes</h1>
          <p>
            From binary search to distributed queues, lessons from the systems I
            study and build.
          </p>
          <label>
            Search articles
            <input
              type="search"
              placeholder="Try Redis or React"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        </div>
        <Stage kind="blog" signal={q.length} />
      </section>
      <div className="tabs">
        {topics.map((t) => (
          <button key={t} aria-pressed={topic === t} onClick={() => set(t)}>
            {t}
          </button>
        ))}
      </div>
      <p role="status">
        {q.trim() && !bodies && !unavailable
          ? "Searching articles…"
          : filtered.length + " results"}
        {unavailable && " · Searching titles and summaries only"}
      </p>
      {filtered.length ? (
        filtered.map((p) => (
          <a className="row" key={p.slug} href={"/blog/" + p.slug}>
            <b>{p.minutes}m</b>
            <div>
              <small>{p.topic}</small>
              <h2>{p.title}</h2>
              <p>{p.excerpt}</p>
            </div>
            <span>↗</span>
          </a>
        ))
      ) : (
        <button
          onClick={() => {
            search("");
            set("All");
          }}
        >
          Clear filters ↺
        </button>
      )}
      <div className="pair">
        <h2>New posts by email</h2>
        <Submit type="newsletter" />
      </div>
    </>
  );
}
export function Post({ index, html }) {
  const p = posts[index],
    next = posts[(index + 1) % posts.length];
  const [loading, setLoading] = useState(!preview),
    [comments, set] = useState([]),
    [likes, count] = useState(0),
    [liked, like] = useState(false),
    [legacy, setLegacy] = useState(false),
    [status, report] = useState(""),
    [busy, pending] = useState(false);
  useEffect(() => {
    if (preview) return;
    let ignore = false;
    service()
      .then(async (api) => {
        const data = await api.fetchBlogPost(p.slug);
        if (ignore) return;
        if (!data) return report("Discussion unavailable.");
        set((current) => [
          ...current.filter(
            (c) => !data.comments.some((item) => item.id === c.id),
          ),
          ...data.comments,
        ]);
        count(data.likeCount);
        const state = api.likeState(p.id);
        like(state.liked);
        setLegacy(state.legacy);
      })
      .catch(() => {
        if (!ignore) report("Discussion unavailable.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [p]);
  async function toggle() {
    if (preview) {
      report("Preview only. Likes are disabled.");
      return;
    }
    pending(true);
    try {
      const r = await (await service()).likeBlogPost(p.id);
      if (r.liked !== liked) {
        like(r.liked);
        if (!r.unchanged) count((n) => Math.max(0, n + (r.liked ? 1 : -1)));
      } else report("Unable to update this like.");
    } catch {
      report("Could not update this like.");
    } finally {
      pending(false);
    }
  }
  async function add(data) {
    const c = await (await service()).addComment(p.id, data.name, data.message);
    if (!c) throw Error();
    set((prev) => [c, ...prev]);
  }
  return (
    <article>
      <div className="meter" />
      <section className="articleHead">
        <div>
          <a href="/blog">← Writing</a>
          <h1>{p.title}</h1>
          <small>
            {p.topic} · {p.minutes} min read
          </small>
          <p>
            By Shalini Kumari ·{" "}
            <time dateTime={p.published_at}>
              {new Date(p.published_at).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              })}
            </time>
          </p>
        </div>
        <Stage kind="post" />
      </section>
      <div
        className="reading"
        onClick={async (e) => {
          const button = e.target.closest(".copyCode");
          if (!button) return;
          const pre = button.parentElement.nextElementSibling;
          try {
            await navigator.clipboard.writeText(pre.textContent);
            button.textContent = "Copied ✓";
          } catch {
            const range = document.createRange();
            range.selectNodeContents(pre);
            window.getSelection().removeAllRanges();
            window.getSelection().addRange(range);
            button.textContent = "Selected for copying";
          }
          setTimeout(() => (button.textContent = "Copy code"), 2200);
        }}
      >
        {html !== undefined ? (
          <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <div className="prose">
            <Suspense fallback={<p>Opening article…</p>}>
              {Markdown ? <Markdown index={index} /> : p.excerpt}
            </Suspense>
          </div>
        )}
        <div className="actions">
          <button
            disabled={busy || loading || legacy}
            onClick={toggle}
            aria-pressed={liked}
          >
            {legacy ? "Previously liked" : liked ? "Unlike" : "Like"} · {likes}
          </button>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(canonicalLink());
                report("Link copied.");
              } catch {
                report(canonicalLink());
              }
            }}
          >
            Copy link
          </button>
        </div>
        <p role="status">{status}</p>
        <h2>Discussion</h2>
        {comments.map((c) => (
          <div key={c.id}>
            <strong>{c.commenter_name}</strong>
            <p>{c.comment_text}</p>
          </div>
        ))}
        <Submit type="comment" onDone={add} />
        <a className="next" href={"/blog/" + next.slug}>
          Next · {next.title} ↗
        </a>
      </div>
    </article>
  );
}
