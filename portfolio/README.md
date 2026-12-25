# Portfolio

The source of [portfolio-gurkunwar.vercel.app](https://portfolio-gurkunwar.vercel.app), built with Astro, React and
Tailwind CSS. Pages are static HTML; React loads only for the contact form.

The background is alive. Draw on it and the drawing falls, lands on the page's own text and can be thrown around
(`src/lib/shapes.ts`). Behind it runs a coloured Game of Life that grows around the text (`src/lib/life.ts`). Both are
plain TypeScript and canvas, with no library.

## Run it

Needs Node 26. Copy `.env.example` to `.env` and add your EmailJS keys to use the contact form.

```sh
npm install
npm run dev
```

Before pushing: `npm run check && npm run lint && npm run build && npm test`
(the first test run needs `npx playwright install chromium`).

## Update it

| To change | Edit |
|---|---|
| Name, links, resume, intro | `src/data/site.ts` |
| Skills | `src/data/skills.ts` |
| Projects | `src/content/projects/`, one Markdown file each. Text below the front matter becomes a case study page. |
| About text | `src/components/About.astro` |
| Colours and fonts | `src/styles/global.css` |
