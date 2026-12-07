import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    /*
     * These three come from the React Compiler rule set. They flag patterns the
     * compiler cannot optimise (reading localStorage in a mount effect, a ref
     * read during render, `Date.now()` for an overdue badge), which are correct
     * code in an app that does not run the compiler. Reported as warnings so
     * they stay visible for a future migration without failing `npm run lint`.
     */
    rules: {
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/refs': 'warn',
      'react-hooks/purity': 'warn',
    },
  },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
]);
