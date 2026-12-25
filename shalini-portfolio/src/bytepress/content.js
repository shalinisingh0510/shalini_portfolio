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
    path: ["Question", "Hybrid retrieval", "Rank fusion", "Response"],
    steps: [
      "Partition requests by language before checking the cache.",
      "Look up both exact terms and semantically similar passages.",
      "Reciprocal rank fusion combines the two ranked lists.",
      "Cache the combined result. A version change invalidates outdated entries.",
    ],
    result:
      "Combining retrieval methods improved Recall@5 by 25% over vector-only retrieval. A benchmark with 500 concurrent virtual users measured p95 latency below 200 ms.",
    note: "Atomic PostgreSQL upserts prevented duplicate records in 10,000 simulated retries. Versioned cache keys achieved a 90% hit rate and cut database queries by 60%.",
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
    path: ["Profiles", "Parallel requests", "Deduplication", "Dashboard"],
    steps: [
      "A user connects their coding profiles.",
      "Providers run concurrently with isolated failures and exponential backoff.",
      "A hash set counts each solved problem once, even with repeat submissions.",
      "Charts show activity and difficulty across available providers.",
    ],
    result:
      "Parallel requests reduced retrieval latency by 65% compared with sequential execution. Hash-based deduplication processed 100,000+ records in linear time.",
    note: "Failure simulations kept healthy providers available. Automated tests covered 85% of the core API modules.",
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
    path: ["Career goal", "Express API", "Groq", "Study plan"],
    steps: [
      "Choose a career path and learning goals.",
      "Authenticate the user before requesting a plan.",
      "Generate a sequence of study topics.",
      "Save notes and progress in PostgreSQL for the next visit.",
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
    path: ["Username", "GitHub API", "Cache", "Recharts"],
    steps: [
      "Enter a GitHub username.",
      "An Express service requests public contribution data.",
      "Cache recent responses to reduce repeated calls.",
      "Compare languages and review pull request activity.",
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
    tech: ["Python", "FastAPI", "RAG"],
    path: ["Email", "Retrieve", "Generate", "Draft"],
    steps: [
      "Pass a message to the pipeline.",
      "Find relevant context for the request.",
      "Generate a contextual suggested response.",
      "Return the suggestion for review.",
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
    path: ["Editor", "API", "Analysis", "Revision"],
    steps: [
      "Collect résumé content in the editor.",
      "Authenticate requests with JWT.",
      "Pass content to the Groq integration.",
      "Review suggestions while editing the résumé.",
    ],
    result: "Users can build and revise their résumé in one application.",
    note: "The MERN application separates the editor from the analysis service.",
  },
  {
    slug: "glamnow",
    repo: "GlamNow",
    title: "GlamNow",
    summary:
      "A marketplace for at-home beauty services and doorstep tailoring in India.",
    tech: ["Marketplace", "Service booking"],
    path: ["Service", "Area", "Provider", "Booking"],
    steps: [
      "Choose beauty or tailoring services.",
      "Check the service area.",
      "Review options for the chosen service.",
      "Request an appointment.",
    ],
    result:
      "The project explores bringing local services into one booking flow.",
    note: "Service availability and location shape the booking experience.",
  },
  {
    title: "DSA Practice Tracker",
    tech: ["C++", "Data Structures", "Algorithms"],
    slug: "dsa-practice-tracker",
    link: github + "/DSA_Learning_And_Practice",
    summary:
      "A collection of coding problems and C++ solutions organized for revision.",
    path: ["Problem", "Pattern", "Solution", "Review"],
    steps: [
      "Identify the inputs and constraints.",
      "Choose a pattern that fits the problem.",
      "Implement and test the solution.",
      "Compare space and time complexity.",
    ],
    result:
      "A searchable record of practice makes it easier to revisit specific patterns.",
    note: "Try the interactive binary search on the DSA page to step through a solution.",
  },
  {
    repo: "shalini_portfolio",
    liveLink: "https://www.shalinikumari.in/",
    slug: "portfolio",
    title: "Shalini’s Portfolio",
    tech: ["React", "Three.js", "Vite", "Supabase"],
    summary:
      "A developer portfolio with interactive 3D models and a searchable writing archive.",
    path: ["Content", "HTML build", "React", "WebGL"],
    steps: [
      "Collect published articles and local project data.",
      "Generate each route with its own title and canonical URL.",
      "Hydrate interactive controls on the client.",
      "Load 3D independently so the content works without a GPU.",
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
