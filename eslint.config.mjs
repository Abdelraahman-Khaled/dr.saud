import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

const eslintConfig = defineConfig([
  ...nextVitals,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'storage/**', 'backups/**']),
  {
    // Dashboard previews show local files (data: URLs) and uploaded images as they are.
    files: ['src/dashboard/**'],
    rules: { '@next/next/no-img-element': 'off' },
  },
]);

export default eslintConfig;
