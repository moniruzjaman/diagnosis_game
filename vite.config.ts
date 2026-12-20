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
      // Keep large vendor libraries in independently cacheable chunks.
      // Motion's feature payload is additionally deferred via LazyMotion.
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('/node_modules/react/') || id.includes('/node_modules/react-dom/') || id.includes('/node_modules/scheduler/')) return 'vendor-react';
            if (id.includes('/node_modules/motion/') || id.includes('/node_modules/motion-dom/') || id.includes('/node_modules/motion-utils/')) return 'vendor-motion';
            if (id.includes('/node_modules/lucide-react/')) return 'vendor-icons';
          },
        },
      },
    },
  };
});
