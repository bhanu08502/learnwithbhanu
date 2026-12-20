import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://bhanu.is-a.dev',
  vite: {
    plugins: [tailwindcss()],
  },
});
