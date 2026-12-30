import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts'],
  },
  {
    rules: {
      '@next/next/no-img-element': 'off',
      // Next.js client components safely sync browser-only APIs (matchMedia, localStorage) inside effects
      'react-hooks/set-state-in-effect': 'off',
    },
  },
];

export default eslintConfig;
