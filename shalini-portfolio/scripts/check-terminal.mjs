import { createServer } from "vite";
import assert from "node:assert/strict";
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  appType: "custom",
});
try {
  const { answer } = await vite.ssrLoadModule("/src/bytepress/answers.js");
  const { work } = await vite.ssrLoadModule("/src/bytepress/content.js");
  for (const project of work) {
    const reply = answer("Explain " + project.title);
    assert.equal(reply.links[0][1], "/projects/" + project.slug);
  }
  for (const [question, pattern] of [
    ["whoami", /Pune/],
    ["What is Shalini’s tech stack?", /FastAPI/],
    ["Where does she work?", /Mercor/],
    ["Who is Shalini?", /Shalini Kumari/],
    ["What did Shalini build with Python?", /GlamNow/],
    ["download résumé", /PDF/],
    ["college", /Alard/],
    ["What is her salary?", /can’t confirm/],
    ["favorite food?", /couldn’t find/],
    ["projects", /Explore/],
    ["writing", /engineering notes/],
    ["contact", /@/],
    ["LeetCode", /1,000/],
  ])
    assert.match(answer(question).text, pattern, question);
  console.log(
    "Terminal answers checked for all projects and 13 common questions",
  );
} finally {
  await vite.close();
}
