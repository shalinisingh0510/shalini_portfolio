import {
  work,
  stack,
  history,
  github,
  linked,
  email,
  posts,
  profile,
} from "./content";
import { dsaProfile } from "../data/dsa";
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f.']/g, "")
    .replace(/[^a-z0-9+]+/g, " ")
    .trim();
const aliases = {
  "sakhi-ai": ["sakhi", "hybrid retrieval", "rank fusion"],
  glamnow: ["glam now", "booking", "salon"],
  "coding-profile-tracker": ["coding tracker", "profile tracker"],
  "your-advisor": ["your adviser", "youradvisor", "roadmap"],
  "open-source-dashboard": ["github dashboard", "contribution dashboard"],
  "email-suggestions": ["email generator", "email ai"],
  "resume-ai": ["resume ai", "ats"],
  "dsa-practice-tracker": ["array rotation", "rotate array"],
  portfolio: ["bytepress", "threejs", "3d animations", "this website"],
};
const link = (p) => [p.title, "/projects/" + p.slug];
const entry = ([date, title, desc]) => title + " (" + date + ")\n" + desc;
const details = (p) =>
  [p.title, p.summary, p.result, p.note, ...p.steps].join(" ");
export function answer(value) {
  const q = normalize(value).replace(
    /^(?:sudo |show |cat |get )?(.+?) (?:txt|md)$/,
    "$1",
  );
  const has = (s) => (" " + q + " ").includes(" " + normalize(s) + " ");
  const say = (text, ...links) => ({ text, links });
  const about = ["About Shalini", "/about"],
    contact = ["Get in touch", "/contact"],
    xp = ["Experience", "/experience"];
  if (/^(help|commands|man|hi|hello|hey|start)$/.test(q))
    return say(
      "Try whoami, skills, projects, experience, education, achievements, writing, resume or contact. Ask about a project by name.\n\n↑ ↓  Recall commands\nclear  Clear history\nexit  Close terminal",
    );
  const project = work.find((p) =>
    [
      p.title,
      ...(p.slug === "portfolio" ? [] : [p.slug]),
      ...(aliases[p.slug] || []),
    ].some(has),
  );
  if (
    project &&
    !(
      project.slug === "portfolio" &&
      /projects|skills|experience|education|contact/.test(q)
    )
  ) {
    const step = project.path.findIndex(has);
    return say(
      project.title +
        "\n" +
        project.summary +
        "\n" +
        (step >= 0
          ? project.steps[step]
          : project.result + " " + project.note) +
        "\n\n" +
        project.tech.join(" · "),
      link(project),
      ["Source", project.link],
    );
  }
  if (
    /\b(available|availability|salary|rate|relocate|notice period|phone|address|age|how old|born|birthday|married|cgpa|gpa)\b/.test(
      q,
    ) &&
    !has("email address")
  )
    return say(
      "I can’t confirm that from the portfolio. You can ask Shalini directly.",
      contact,
    );
  if (/\b(resume|cv|pdf)\b/.test(q))
    return say(
      "Read Shalini’s résumé online or download the PDF.",
      ["Résumé", "/resume"],
      ["PDF", "/resume.pdf"],
    );
  if (
    /\b(education|college|degree|studies|study|studying|university|graduat\w*|alard|btech|branch)\b/.test(
      q,
    )
  )
    return say(entry(history[0]), about);
  if (
    /\b(current role|current job|currently working|work now|where does (she|shalini) work|employer)\b/.test(
      q,
    )
  )
    return say(entry(history.at(-1)), xp);
  const job = history
    .slice(1)
    .find((h) => has(h[1].split(" ")[0]) && !h[1].startsWith("Backend"));
  if (job) return say(entry(job), xp);
  if (
    /\b(internships?|experience|career|work history|jobs?|employer|currently|working|where does she work|where does shalini work|role|open source)\b/.test(
      q,
    )
  )
    return say(
      (q.includes("intern")
        ? [history[1]]
        : q.includes("open source")
          ? [history[2]]
          : [history[5], history[2], history[1]]
      )
        .map(entry)
        .join("\n\n"),
      xp,
    );
  if (
    /\b(achievements?|awards?|rank|codevita|hackathons?|pull requests|why hire|why should i hire)\b/.test(
      q,
    )
  )
    return say(
      "Shalini has solved 1,000+ DSA problems, merged 20+ pull requests and earned AIR 670 in TCS CodeVita.\n" +
        entry(history[3]),
      xp,
      ["Coding profiles", "/dsa"],
    );
  if (
    /\b(leetcode|gfg|geeksforgeeks|codeforces|dsa|coding profiles|problems|competitive programming)\b/.test(
      q,
    )
  )
    return say(
      "Shalini has solved 1,000+ DSA problems across platforms. Explore her profiles or try the binary search demo.",
      ["Binary search", "/dsa"],
      ...dsaProfile.profiles
        .filter((p) => /LeetCode|GeeksforGeeks|Codeforces/.test(p.platform))
        .map((p) => [p.platform, p.link]),
    );
  if (/\b(github|linkedin|socials?|connect)\b/.test(q))
    return say(
      "Find Shalini’s code and professional profile here.",
      ["GitHub", github],
      ["LinkedIn", linked],
    );
  if (/\b(hire|contact|reach|email|mail|message|recruit|collaborate)\b/.test(q))
    return say(
      "Email Shalini at " + email + " or use the contact form.",
      ["Email", "mailto:" + email],
      contact,
    );
  if (/\b(blog|articles?|posts?|writing|written|writes?|notes)\b/.test(q)) {
    const filtered = posts.filter((p) =>
      normalize(p.title + " " + p.topic)
        .split(" ")
        .some(
          (t) =>
            t.length > 3 &&
            has(t) &&
            ![
              "about",
              "writing",
              "notes",
              "with",
              "from",
              "what",
              "does",
            ].includes(t),
        ),
    );
    return say(
      "Shalini has " +
        posts.length +
        " engineering notes. Here are a few to explore.",
      ...(filtered.length ? filtered : posts)
        .slice(0, 3)
        .map((p) => [p.title, "/blog/" + p.slug]),
      ["All writing", "/blog"],
    );
  }
  const tech = [...new Set(work.flatMap((p) => p.tech))].filter(
    (t) => has(t) && normalize(t).length > 2,
  );
  const matches = work.filter(
    (p) =>
      p.tech.some((t) => tech.includes(t)) ||
      (has("python") && p.tech.includes("FastAPI")) ||
      (has("ai") && /ai|sakhi|email|advisor/.test(p.slug)),
  );
  if (matches.length)
    return say(
      "Projects using " +
        (tech.join(", ") || "AI") +
        "\n" +
        matches.map((p) => p.title + " — " + p.summary).join("\n"),
      ...matches.map(link),
    );
  if (
    /\b(projects?|built|build|portfolio|work|ls|created|made|showcase)\b/.test(
      q,
    )
  )
    return say(
      "Explore " +
        work.length +
        " projects. Type a name for its implementation details.",
      ...work.map(link),
    );
  if (
    /\b(skills?|stack|technologies|languages?|tools|backend|frontend|databases?|knows?|coding)\b/.test(
      q,
    ) ||
    stack.some((s) => s[1].split(", ").some(has))
  )
    return say(
      stack.map(([name, list]) => name + " — " + list).join("\n") +
        "\nAlso C++, SQL and algorithms.",
      ["Skills", "/skills"],
    );
  if (
    /^(whoami|about|who are you|shalini( kumari)?|shaini|bio|intro)$|\b(whos shalini|who is shal\w+|who is she|who is shaini|about shal\w+|about her|yourself|introduce|based|location|city|live|where is|from where|what does (she|shalini) do)\b/.test(
      q,
    )
  )
    return say(
      "Shalini Kumari · Pune, India\n" + profile + "\n" + entry(history.at(-1)),
      about,
      ["Résumé", "/resume"],
    );
  const terms = q
    .split(" ")
    .filter(
      (t) =>
        t.length >= 5 &&
        !/^(about|which|where|would|could|there|shalini|kumari|explain|please|using|their|project|these|other)$/.test(
          t,
        ),
    );
  const related = work.filter((p) =>
    terms.some((t) => normalize(details(p)).split(" ").includes(t)),
  );
  if (related.length)
    return say(
      "Related portfolio work\n" +
        related
          .slice(0, 2)
          .map((p) => p.title + " — " + p.summary)
          .join("\n"),
      ...related.slice(0, 2).map(link),
    );
  return say(
    "I couldn’t find that in Shalini’s portfolio. Try a project name or type help.",
    about,
    contact,
  );
}
