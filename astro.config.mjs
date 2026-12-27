import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://bhanu.is-a.dev',
  // Career paths were removed; old links and bookmarks go to Topics.
  redirects: Object.fromEntries(
    ['', '/cloud-engineer', '/cloud-architect', '/devops-engineer', '/site-reliability-engineer', '/devsecops-engineer', '/mlops-engineer', '/ai-engineer'].map((p) => [`/paths${p}`, '/topics'])
  ),
  vite: {
    plugins: [tailwindcss()],
  },
});
