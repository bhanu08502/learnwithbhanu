# learnwithbhanu

A free learning platform for Cloud, DevOps, DevSecOps and AI engineering: role-based career paths with progress tracking, plain-language topics with diagrams and short videos, architecture patterns, and hands-on tool guides. Written by Bhanu, Cloud Architect. Live at https://bhanu.is-a.dev.

Built with [Astro](https://astro.build) and Tailwind CSS.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
```

- Blog posts: `src/content/blog/*.md` (cover images in `public/blog/`)
- Site name, tagline, profile, and bio: `src/data/site.ts` (home page is `src/pages/index.astro`, author page is `src/pages/about.astro`)
- Career paths, one per job role (what the role does, skills, certifications, and a module-by-module curriculum): `src/data/paths.ts`, pages in `src/pages/paths/`. Lessons not on the site yet are marked `soon(...)`: they're the content roadmap. Progress is kept in the browser (`src/utils/progress.ts`)
- Topics and tool guides data: `src/data/topics.ts`, `src/data/materials.ts`. Each topic also needs a video in `src/data/topicVideos.ts` and a script in `src/data/topicScripts.ts`
