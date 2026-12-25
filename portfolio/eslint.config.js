import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import astro from 'eslint-plugin-astro';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default defineConfig(
  // Hairline UI components are vendored; only their radius, height and type sizes are changed to fit the theme.
  { ignores: ['.github', 'dist', '.astro', 'src/components/ui', 'test-results', 'playwright-report'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  astro.configs.recommended,
  { files: ['**/*.tsx'], ...reactHooks.configs.flat['recommended-latest'] },
);
