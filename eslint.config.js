// Flat ESLint config (ESLint 9). Type-aware linting is intentionally left off
// for now to keep first-run noise low; enable later once the baseline is clean.
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default tseslint.config(
  {
    ignores: [
      'dist/',
      'node_modules/',
      'public/sw.js',
      'og-assets/',
      'reference-sets/',
      '.agents/',
      '.claude/',
      '.codex/',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.es2022 },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      // Relaxations for this codebase's compact style; revisit over time.
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
  {
    // Node-side scripts, API functions, tests and config files.
    files: ['scripts/**/*.{mjs,ts}', 'api/**/*.ts', 'tests/**/*.{ts,tsx}', '*.config.{js,ts,mjs}', 'vite.config.ts'],
    languageOptions: {
      globals: { ...globals.node },
    },
  },
  {
    // Vercel serverless functions run on the Node runtime.
    files: ['api/**/*.ts'],
    rules: {
      'no-restricted-globals': 'off',
    },
  }
);
