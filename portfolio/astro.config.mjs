import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://portfolio-gurkunwar.vercel.app',
  integrations: [react(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
    // Keeps the VITE_EMAILJS_* names that .env and the Vercel project already use.
    envPrefix: ['PUBLIC_', 'VITE_'],
  },
});
