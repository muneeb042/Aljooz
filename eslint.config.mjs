import next from 'eslint-config-next';

const config = [
  ...next,
  {
    ignores: ['.next/**', 'node_modules/**', 'public/**', 'coverage/**', 'e2e/**'],
  },
];

export default config;
