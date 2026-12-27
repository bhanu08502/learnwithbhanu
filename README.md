# learnwithbhanu

A free learning platform for Cloud, DevOps, DevSecOps and AI engineering: plain-language topics with diagrams and short videos, architecture patterns, and hands-on tool guides. Written by Bhanu, Cloud Architect. Live at https://bhanu.is-a.dev.

Built with [Astro](https://astro.build) and Tailwind CSS.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
```

- Blog posts: `src/content/blog/*.md` (cover images in `public/blog/`)
- Site name, tagline, profile, and bio: `src/data/site.ts` (home page is `src/pages/index.astro`, author page is `src/pages/about.astro`)
- Topics and tool guides data: `src/data/topics.ts`, `src/data/materials.ts`. Where each topic sits on the Topics page is set in `src/data/library.ts`. Each lesson also needs a video in `src/data/topicVideos.ts` and a script in `src/data/topicScripts.ts`
