const browserGlobals = Object.fromEntries(
  ['document', 'window', 'navigator', 'localStorage', 'matchMedia', 'location', 'innerHeight', 'performance',
    'HTMLDialogElement', 'IntersectionObserver', 'ResizeObserver', 'requestAnimationFrame', 'cancelAnimationFrame',
    'addEventListener', 'setInterval', 'clearInterval', 'getComputedStyle', 'scrollTo', 'scrollY', 'innerWidth',
    'setTimeout', 'clearTimeout', 'URL', 'DOMException', 'Image', 'CSS', 'MutationObserver'].map((name) => [name, 'readonly']),
);

export default [
  { ignores: ['.verification/**', 'playwright-report/**', 'test-results/**', '.lighthouseci/**'] },
  {
    files: ['scripts/**/*.js', 'tests/**/*.{js,mjs}', '*.js'],
    languageOptions: {
      globals: { ...browserGlobals, process: 'readonly', console: 'readonly', fetch: 'readonly', Buffer: 'readonly' },
    },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-unreachable': 'error',
      'no-dupe-keys': 'error',
      'eqeqeq': 'error',
    },
  },
];
