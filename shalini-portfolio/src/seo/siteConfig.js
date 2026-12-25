export const siteConfig = {
  siteUrl: import.meta.env.VITE_SITE_URL || "https://www.shalinikumari.in",
  defaultTitle: "Shalini Kumari | Software Developer | Alard University",
  titleTemplate: "%s | Shalini Kumari",
  description:
    "Shalini Kumari, Software Developer from Alard University. Explore projects, DSA skills, and web development work.",
  keywords: [
    "Shalini Kumari",
    "Shalini Singh",
    "Shalini Kumari Alard",
    "Shalini DSA",
    "Shalini Kumari portfolio",
    "Shalini Kumari Alard University",
    "React developer portfolio",
    "Software developer portfolio",
  ],
  author: "Shalini Kumari",
  locale: "en_US",
  themeColor: "#f4f1e9",
  image: "/byte/share.jpg",
  twitterHandle: "@shalinikumari",
  pages: ["/", "/about", "/skills", "/projects", "/resume", "/contact"],
  person: {
    name: "Shalini Kumari",
    jobTitle: "Software Developer",
    sameAs: [
      "https://github.com/shalinisingh0510",
      "https://www.linkedin.com/in/shalini-kumari-61190830a/",
      "https://leetcode.com/u/Shalu_codeThrust/",
      "https://codeforces.com/profile/Shalu_codethrust",
      "https://www.instagram.com/shalinishareyasingh/",
    ],
    alumniOf: "Alard University",
    knowsAbout: ["Data Structures", "Algorithms", "React", "Node.js", "Problem Solving"],
    nationality: "Indian",
    gender: "Female",
  },
}

export const pageMetaByPath = {
  "/": {
    title: "Shalini Kumari | Software Developer | Alard University",
    description:
      "Shalini Kumari, Software Developer from Alard University. Explore projects, DSA skills, and web development work.",
  },
  "/about": {
    title: "About",
    description:
      "Know more about Shalini Kumari, engineering mindset, and software development journey.",
  },
  "/skills": {
    title: "Skills",
    description:
      "Technical skills of Shalini Kumari across React, Node.js, JavaScript, and DSA.",
  },
  "/projects": {
    title: "Projects",
    description:
      "Projects by Shalini Kumari showcasing scalable full-stack development and problem solving.",
  },
  "/resume": {
    title: "Resume",
    description:
      "Download Shalini Kumari's resume with software engineering, DSA, and open-source experience.",
  },
  "/contact": {
    title: "Contact",
    description:
      "Get in touch with Shalini Kumari for software engineering opportunities and collaborations.",
  },
}
