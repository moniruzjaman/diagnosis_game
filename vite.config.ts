import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  // For GitHub Pages deployment, set base to repo name
  // For Vercel or custom domain, leave base as '/'
  const base = process.env.GITHUB_PAGES ? '/diagnosis_game/' : '/';
  
  return {
    plugins: [react(), tailwindcss()],
    base,
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: true,
      allowedHosts: true as const,
      proxy: {
        // The Vite dev server serves the app on port 3000 while `vercel dev`
        // serves the serverless functions on port 3001. Pointing this at 3000
        // would make the dev server proxy to itself.
        '/api': {
          target: process.env.API_PROXY_TARGET || 'http://localhost:3001',
          changeOrigin: true,
          secure: false,
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      minify: 'esbuild' as const,
    },
  };
});
