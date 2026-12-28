# Shalini Kumari | Bytepress

The Vite and React app lives in this directory. Production runs on [www.shalinikumari.in](https://www.shalinikumari.in/) through the repository's Vercel integration.

## Local review

Use Node 22.12 or later and run `npm ci`, `npm run lint`, `npm run build:preview`, then `npm run preview`. Open [the local preview](http://127.0.0.1:5821). The preview build uses the published snapshot and disables submissions. The preview server serves whatever was most recently built, so use the preview build for interaction tests.

## Production

Run `npm run build` with VITE_SUPABASE_URL and either VITE_SUPABASE_ANON_KEY or VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY. Store the mail settings GMAIL_APP_PASSWORD, GMAIL_USER and CONTACT_TO_EMAIL only in the function environment. Never prefix mail credentials with VITE_. The terminal has an optional server-side AI path. Add `AI_GATEWAY_API_KEY` to the Vercel function environment to enable streamed AI answers grounded in the curated résumé, portfolio and public GitHub context. The terminal is lazy-loaded, and its local answer fallback still works when this key is absent or the provider is unavailable. Never expose this key with a `VITE_` prefix.

The production build reads published articles, generates individual pages, creates robots.txt and the sitemap, and checks the generated HTML. Rebuild after publishing, updating or withdrawing an article. The optional short search titles in `src/bytepress/titles.js` do not replace article headlines. Project data and route metadata live in `src/bytepress/content.js`.

For a fresh database, apply `supabase/schema.sql`, `supabase/blog-extend.sql` and `supabase/portfolio-permissions.sql` in order as the database owner. The build never runs SQL. Browser roles can read published articles, submit messages and subscriptions, and comment on published articles. Like changes go through `portfolio_like` with a separate random token per post. Older likes are preserved as read-only. Keep `portfolio_private` outside the exposed Data API schemas. Manage content and inbox data through the owner dashboard.
