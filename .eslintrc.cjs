module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', 'storybook-static', 'artifacts', '.eslintrc.cjs'],
  parser: '@typescript-eslint/parser',
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true },
    ],
  },
  overrides: [
    {
      // Root config and one-off Node scripts use require/process, which the
      // browser-only env above does not provide.
      files: ['*.cjs', '*.js', 'scripts/**/*.js', 'scripts/**/*.cjs', 'scripts/**/*.mjs'],
      env: { node: true },
      rules: {
        // CommonJS is the right idiom for these Node scripts.
        '@typescript-eslint/no-var-requires': 'off',
      },
    },
  ],
}
