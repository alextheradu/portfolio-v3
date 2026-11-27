// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

// the blog's a separate app, so point local /blog requests at the live site
const blogProxy = {
  '/blog': { target: 'https://alexradu.co', changeOrigin: true }
};

export default defineConfig({
  integrations: [react()],
  vite: {
    server: {
      allowedHosts: true,
      proxy: blogProxy
    },
    preview: {
      allowedHosts: true,
      proxy: blogProxy
    }
  }
});
