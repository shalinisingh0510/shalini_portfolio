# Bytepress preview

Use Node.js 22 or later. From the extracted folder, run `node scripts/preview.mjs` and open http://127.0.0.1:5821 in your browser. If another preview already occupies the port, run `PORT=5822 node scripts/preview.mjs` on macOS and open http://127.0.0.1:5822 instead.

The archive includes the prebuilt preview. No dependency installation is needed. Links to the résumé open the supplied PDF with its original contact details. Links to external sites require internet access. Submissions and likes are disabled. The pages are marked noindex. Do not publish this preview build.

Press Command + K or Control + K to find any page. Use the arrow keys and Enter to open a result. Filter the Work gallery by category or hover over its keycaps. Double-click a rotated model to reset the viewing angle.

Try S and K on the homepage, drag the models, take a photo on About, switch cartridges on Work and follow the stages on a project's laptop. On DSA, choose a target and step through binary search. Pause applies across pages in the current tab.

## Source workspace

In the original source project, run `npm ci`, `npm run build:preview`, `npm run check:pages` and `npm run preview` to recreate the local preview. The production command `npm run build` refreshes published articles from Supabase using VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY or VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY. Rebuild after publishing, editing or unpublishing an article. The production build enables submissions and indexing. Verify delivery, database policies, canonical redirects and the hosted 404 response before launch.
