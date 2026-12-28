import { streamText } from "ai";
import process from "node:process";
import { Buffer } from "node:buffer";

const knowledge = `You are Byte, the portfolio assistant for Shalini Kumari. Answer only from this verified context. Say when the answer is not present. Never invent salary, age, private details, employers or metrics. Keep answers concise and recruiter-friendly.

Shalini Kumari is a backend and AI developer in Pune, India. She studies Electronics and Telecommunication Engineering at Alard College of Engineering & Management. Public email is shalinishareyasingh@gmail.com. GitHub is https://github.com/shalinisingh0510. LinkedIn is https://www.linkedin.com/in/shalini-kumari-61190830a/.

Experience: Mercor (Nov 2026–Present), Machine Learning Writer. Evaluated 65+ model-generated technical solutions and built reproducible evaluation cases. GirlScript Summer of Code (Sep–Dec 2025), fixing React state, pagination and REST validation. Infosys Springboard (2025), EHR data preparation and schema organization. HackerRank Orchestrate (2026), AI agent, ranked 1,071 of 4,094.

Projects: Sakhi AI uses Next.js, TypeScript, FastAPI, PostgreSQL and Redis for women’s health education. Its backend uses rewritten queries, embeddings, SQL joins, source filtering and reciprocal rank fusion. Coding Profile Tracker uses React, Node.js, Express, MongoDB and Chart.js, with concurrent provider requests, failure isolation and dashboard charts. Your Advisor uses React, Node.js, Express, PostgreSQL and Groq for structured learning roadmaps. Open Source Dashboard aggregates GitHub profile, repository, event and pull-request data concurrently. Email Suggestions uses Python, FastAPI, FAISS, Gemini and Sentence Transformers for retrieval-augmented email drafts with a fallback. ResumeAI uses keyword-based ATS analysis. GlamNow uses FastAPI, Python and SQLAlchemy with idempotency keys, row locks and ten-minute reservation holds. C++ Algorithm Practice contains array rotation, parity and sum exercises. This portfolio uses React, Three.js, Vite and Supabase with prerendered routes and worker-based 3D scenes.

Résumé facts: 1,000+ DSA problems solved, 20+ merged pull requests and AIR 670 in TCS CodeVita. Do not make claims beyond this context.`;

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL_OIDC_TOKEN)
    return res.status(503).json({ error: "AI is not configured" });
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const question = String(body.question || "").trim().slice(0, 1200);
  if (!question) return res.status(400).json({ error: "Question is required" });
  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
  try {
    const result = streamText({
      model: "openai/gpt-5.4-mini",
      system: knowledge,
      messages: [...history, { role: "user", content: question }],
      maxOutputTokens: 320,
    });
    const response = result.toTextStreamResponse();
    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    const reader = response.body.getReader();
    res.flushHeaders?.();
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      res.write(Buffer.from(value));
    }
    return res.end();
  } catch {
    return res.status(502).json({ error: "AI service unavailable" });
  }
}
