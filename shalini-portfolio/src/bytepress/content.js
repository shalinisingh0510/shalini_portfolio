import articles from "virtual:article-index";

export const github = "https://github.com/shalinisingh0510";
export const linked = "https://www.linkedin.com/in/shalini-kumari-61190830a/";
export const email = "shalinishareyasingh@gmail.com";
export const profile =
  "Backend developer in Pune working with Python, TypeScript, distributed systems and AI.";
export const work = [
  {
    slug: "sakhi-ai",
    title: "Sakhi AI",
    tech: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "Redis"],
    repo: "Sakhi-AI-frontend",
    backend: "Sakhi-AI-BACKEND-",
    summary:
      "A women’s health education platform that combines keyword and vector search.",
    path: ["Query", "Sources", "Rank fusion", "Evidence"],
    steps: [
      "The retriever turns a rewritten question into one or more search phrases. It cleans each phrase before embedding it. If none survive, it returns an insufficient-context result instead of searching with an empty vector.",
      "A SQLAlchemy join ties each passage to its parent document and source. Inactive sources and superseded documents are excluded before scoring. An optional topic can narrow the set further.",
      "Each passage gets two ranks, one for cosine similarity and one for keyword matches. Reciprocal rank fusion uses 60 as the offset. A passage that misses both thresholds drops out, while a strong result on either list can still qualify.",
      "The service can adjust scores for source trust and age before sorting. It returns the best k passages, with optional compression and conflict resolution. This stage supplies evidence for a response. It does not generate the answer itself.",
    ],
    result:
      "The retriever combines literal keywords and semantic similarity, then returns a ranked list of source passages.",
    note: "Filtering outdated or inactive sources happens before scoring. When no usable query remains, the retriever signals that it lacks context.",
  },
  {
    title: "Coding Profile Tracker",
    repo: "codingProfileTracker-frontend",
    liveLink: "https://coding-profile-tracker-frontend.vercel.app/",
    slug: "coding-profile-tracker",
    backend: "codingProfileTracker-Backend",
    tech: [
      "React",
      "Node.js",
      "Express",
      "MongoDB",
      "Chart.js",
      "Vite",
      "Tailwind CSS",
    ],
    summary:
      "A unified programming dashboard that collects activity from seven coding platforms.",
    path: ["Profile", "Fan out", "Aggregate", "Dashboard"],
    steps: [
      "The Express controller looks up the user by the authenticated ID. A missing record returns 404. The seven connected handles determine which providers need a request.",
      "Each connected provider gets its own promise. A missing handle resolves to null. A rejected provider resolves to an error object, so a Codeforces failure can leave LeetCode and GitHub data intact.",
      "Promise.all returns results in provider order. The controller reads totalSolved, problemsSolved or totalContributions and counts unavailable sources as zero. Its combined figure includes GitHub activity and can count the same problem on two platforms.",
      "The response keeps the individual provider data alongside the combined total. The React dashboard uses line charts for rating history and bars for solved problems. The daily figure is an estimate using a fixed 365-day denominator.",
    ],
    result:
      "A single dashboard can still display the healthy providers when one request fails. Each platform keeps its own details.",
    note: "The controller combines activity counts. The platform breakdown is the right place to compare actual problem counts.",
  },
  {
    title: "Your Advisor",
    repo: "YOUR-ADVISER",
    liveLink: "https://your-adviser-ow9p.vercel.app/",
    tech: [
      "React",
      "Node.js",
      "Express",
      "PostgreSQL",
      "Groq AI",
      "Tailwind CSS",
    ],
    slug: "your-advisor",
    summary:
      "A learning roadmap that starts with a career goal and keeps notes alongside progress.",
    path: ["Questionnaire", "Groq", "PostgreSQL", "Progress"],
    steps: [
      "A student chooses a domain, level, weekly time budget and learning style. Missing answers have defaults so the service can still request an eight-week plan for a beginner.",
      "The prompt asks for weekly skills, difficulty, tasks and learning resources. The Groq request specifies a JSON object, which lets the server work with individual weeks instead of rendering a long chat response.",
      "The service parses the first response, extracts the roadmap array and inserts it with the authenticated user ID and focus area. Parameterized values keep the generated content separate from the SQL statement.",
      "Progress and notes are updated on the most recently created plan for that user. The history query retains earlier plans, so a change of career goal does not erase the previous roadmap.",
    ],
    result:
      "Each student can return to the same plan, check off topics and keep study notes.",
    note: "The frontend runs on Vercel and the API runs on Render. JWT authentication ties saved work to the student.",
  },
  {
    repo: "Open-Source-contribution-dashboard",
    liveLink: "https://open-source-contribution-dashboard.vercel.app/",
    tech: ["React", "Node.js", "Express", "Recharts", "GitHub API"],
    slug: "open-source-dashboard",
    title: "Open Source Dashboard",
    summary:
      "GitHub contribution trends across repositories, languages and pull requests.",
    path: ["GitHub API", "Languages", "Pull requests", "Repositories"],
    steps: [
      "The service validates the username, then requests the profile, repositories, recent events and pull request statistics concurrently. These four requests do not depend on one another.",
      "Language totals are measured in bytes. The service divides each language by total bytes, rounds percentages and sorts the top eight. A large project can influence this chart more than several small repositories.",
      "The dashboard calculates the percentage of pull requests that merged. It handles a zero denominator explicitly and tracks archived repositories separately when counting active projects.",
      "Two independent copies of the repository list are sorted by stars and last update. Each view shows up to eight projects, so a popular older library and a new experiment can both surface.",
    ],
    result:
      "The dashboard puts repository statistics and activity trends in one view.",
    note: "Separating routes, controllers and services keeps data retrieval independent of the charts.",
  },
  {
    slug: "email-suggestions",
    repo: "email-ai-generator",
    title: "Email Suggestions",
    summary:
      "A Python pipeline for drafting replies using retrieval-augmented generation.",
    tech: ["Python", "FastAPI", "FAISS", "Gemini", "Sentence Transformers"],
    path: ["Embed", "Retrieve", "Prompt", "Reply"],
    steps: [
      "The generator loads a FAISS index and its example mapping. A SentenceTransformer encodes the incoming email, then NumPy converts the vector to float32 and FAISS normalizes it for lookup.",
      "The index returns three neighbours by default. The code skips missing indices and maps each valid result back to a historical incoming message and its ideal reply.",
      "The prompt pairs the new message with relevant examples as guidance for tone and policy. It requests just the response body so the result can be reviewed as an email draft.",
      "Gemini supplies the draft when available. If the model is missing, fails or returns blank text, the fallback checks for refund, delivery and sign-in topics before trying an example or a generic response.",
    ],
    result: "The same pipeline can run on its own or behind an API.",
    note: "A separate FastAPI entry point lets interfaces use the backend without embedding the retrieval code.",
  },
  {
    slug: "resume-ai",
    repo: "resume-maker",
    title: "ResumeAI",
    summary: "A résumé builder with AI-assisted analysis and editing.",
    tech: ["React", "Node.js", "MongoDB", "Express", "Groq"],
    path: ["Role", "Skills", "Scoring", "Feedback"],
    steps: [
      "The résumé tool has a rule-based analysis path alongside its AI features. It normalizes the text and chooses a keyword list for the selected role, defaulting to an entry-level software engineering role.",
      "Two filters split the skills into present and missing terms. They use case-insensitive substring matching, so a mention inside another word can match and a synonym may be missed.",
      "The engine divides matched skills by the size of the role list. Education and the first 500 characters are analyzed separately. The skill percentage measures keyword coverage, not a probability of getting hired.",
      "The report returns the rounded score with the actual matched and missing terms. A candidate can check each suggestion against their experience before deciding what to change.",
    ],
    result:
      "A candidate can see which terms contributed to the score and review gaps against the job description.",
    note: "A deterministic checklist provides repeatable feedback. The AI writing tools are a separate feature.",
  },
  {
    slug: "glamnow",
    repo: "GlamNow",
    title: "GlamNow",
    summary:
      "A booking platform for beauty and tailoring services with timed reservations and payment checks.",
    tech: ["FastAPI", "Python", "SQLAlchemy", "TypeScript"],
    path: ["Retry check", "Lock slot", "Hold", "Payment"],
    steps: [
      "Creating a booking begins with an idempotency key. The service looks for an existing booking before calculating a new quote, so repeating an already completed request can return the original booking.",
      "For a scheduled appointment the service selects the requested slot with a row lock. It checks the expiry of any reservation while holding that lock, preventing simultaneous requests from both claiming availability.",
      "An unavailable slot returns a conflict. Otherwise, the service records the customer and a ten-minute expiry. The booking stores the appointment details and a quote before committing the transaction.",
      "Payment initiation verifies the customer, hold status and expiry. An expired hold is recorded as a state change before the service rejects payment and asks the customer to choose another slot.",
    ],
    result:
      "A customer can reserve a scheduled appointment while completing payment. The reservation expires if checkout takes too long.",
    note: "An idempotency key handles repeat requests. A row lock addresses a different problem, two customers attempting to reserve the same slot.",
  },
  {
    title: "C++ Algorithm Practice",
    tech: ["C++", "Data Structures", "Algorithms"],
    slug: "dsa-practice-tracker",
    link: github + "/DSA_Learning_And_Practice",
    summary:
      "Three small C++ exercises, including an in-place solution for rotating an array.",
    path: ["Reduce k", "Reverse left", "Reverse right", "Reverse all"],
    steps: [
      "For an array of length n, rotating right by n positions leaves the array unchanged. The solution uses k modulo n to remove full turns. It assumes a non-empty array and a non-negative rotation count.",
      "Split at n − k. Reverse the prefix while keeping the last k numbers in place. The blue tiles show the prefix. Increase k to move the split one place to the left.",
      "Reverse the suffix separately. Each group is now backwards, but the groups are still on their original sides of the split.",
      "Reverse the entire array once. The groups trade places and the values inside each group return to their original order. Three in-place reversals take linear time and constant auxiliary space.",
    ],
    result:
      "The public repository includes C++ exercises on parity, sums and array rotation. The interactive example follows rotatearry.cpp.",
    note: "The split point is the key to the rotation. Using the standard library keeps the solution short without allocating another array.",
  },
  {
    repo: "shalini_portfolio",
    liveLink: "https://www.shalinikumari.in/",
    slug: "portfolio",
    title: "Shalini’s Portfolio",
    tech: ["React", "Three.js", "Vite", "Supabase"],
    summary:
      "A developer portfolio with interactive 3D models and a searchable writing archive.",
    path: ["Server build", "Routes", "HTML files", "Sitemap"],
    steps: [
      "Vite compiles a server-side React entry that can render the site during the build. The production server can serve static files without starting a React process for every request.",
      "The renderer exports the route list for pages, projects and published articles. The script checks path shapes before writing output and adds a separate missing-page template.",
      "Each route gets a directory if needed and a complete HTML document. The browser can display the main content before React attaches controls and the 3D renderer starts.",
      "The same route list creates the XML sitemap. The separate 404 template stays out of the index. The build then checks canonical links, metadata, internal references and article bodies.",
    ],
    result:
      "Projects and writing have individual URLs. The most important content is present before JavaScript runs.",
    note: "A static image stands in for every 3D scene until its renderer is ready.",
  },
].map((p) => ({ ...p, link: p.link || github + "/" + p.repo }));
export const stack = [
  [
    "Frontend",
    "React, Next.js, TypeScript, JavaScript, HTML, CSS, Tailwind CSS",
    "Interfaces for dashboards, study plans and AI search.",
    1,
  ],
  [
    "Backend",
    "Python, FastAPI, Node.js, Express, REST, JWT",
    "Concurrent APIs with retries, fault isolation and graceful degradation.",
    4,
  ],
  [
    "Data & AI",
    "PostgreSQL, MongoDB, MySQL, Supabase, Redis, SQLAlchemy, RAG",
    "Hybrid retrieval, rank fusion, cache invalidation and atomic upserts.",
    0,
  ],
  [
    "Infrastructure",
    "AWS, Docker, GitHub Actions, Git, GitHub, Postman, Linux, VS Code",
    "Testing, continuous integration and deployments across cloud services.",
    1,
  ],
];
export const history = [
  [
    "2023 – 2027",
    "Alard College of Engineering & Management",
    "B.Tech in Electronics & Telecommunication Engineering, Pune.",
  ],
  [
    "2025",
    "Infosys Springboard",
    "Worked on EHR data preparation, validation and schema organization in a virtual internship.",
  ],
  [
    "Sep – Dec 2025",
    "GirlScript Summer of Code",
    "Fixed React state and pagination bugs, added registration support for 44 country codes and improved REST API validation.",
  ],
  [
    "2026",
    "HackerRank Orchestrate",
    "Built and deployed an AI agent. Ranked 1,071 out of 4,094 globally.",
  ],
  [
    "2026",
    "Backend projects",
    "Built hybrid search for Sakhi AI and concurrent profile aggregation for Coding Profile Tracker.",
  ],
  [
    "Nov 2026 – Present",
    "Mercor",
    "Machine Learning Writer, independent contractor. Evaluated 65+ model-generated technical solutions, diagnosed reasoning errors and built reproducible evaluation cases.",
  ],
];
export const posts = articles.map((a) => ({
  ...a,
  title: a.title.replace(/^\d+\.\s*/, ""),
  topic: a.blog_categories?.name || "Engineering",
}));
export const pages = {
  "/": ["home", "Shalini Kumari | Backend & AI Developer", profile],
  "/about": [
    "about",
    "About Shalini Kumari",
    "Meet Shalini, a developer in Pune building backend systems and AI applications while studying electronics and telecommunication engineering.",
  ],
  "/skills": [
    "skills",
    "Technical skills",
    "Explore Shalini’s experience with FastAPI, Node.js, Python, PostgreSQL, Redis, React and AWS through working projects.",
  ],
  "/experience": [
    "experience",
    "Experience & contributions",
    "Engineering milestones, open source work, internships and machine learning evaluation at Mercor.",
  ],
  "/dsa": [
    "dsa",
    "Algorithms & coding practice",
    "Explore Shalini’s coding profiles and step through an interactive binary search in 3D.",
  ],
  "/projects": [
    "projects",
    "Software projects",
    "Explore nine projects including Sakhi AI, Coding Profile Tracker and Your Advisor with architecture walkthroughs and source links.",
  ],
  "/resume": [
    "resume",
    "Résumé",
    "Read or download Shalini Kumari’s latest résumé covering backend engineering, AI, open source and competitive programming.",
  ],
  "/contact": [
    "contact",
    "Contact",
    "Contact Shalini Kumari about engineering roles, open source projects or technical collaboration.",
  ],
  "/blog": [
    "blog",
    "Engineering articles",
    "Search technical articles on algorithms, databases, APIs, distributed systems and web development.",
  ],
};
work.forEach(
  (p, i) => (pages["/projects/" + p.slug] = ["detail", p.title, p.summary, i]),
);
posts.forEach(
  (p, i) => (pages["/blog/" + p.slug] = ["post", p.title, p.excerpt, i]),
);
export const lookup = (path) =>
  pages[path] || ["missing", "Page not found", "This page is unavailable."];
