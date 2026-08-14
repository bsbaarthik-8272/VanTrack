module.exports = {
  root: true,

  extends: ['@react-native', 'prettier'],

  plugins: ['import', 'simple-import-sort', 'unused-imports'],

  rules: {
    /*
     * -------------------------------------------------------
     * General
     * -------------------------------------------------------
     */
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'no-debugger': 'warn',
    'no-duplicate-imports': 'error',

    /*
     * -------------------------------------------------------
     * Imports
     * -------------------------------------------------------
     */
    // 'simple-import-sort/imports': 'error',
    // 'simple-import-sort/exports': 'error',

    /*
     * -------------------------------------------------------
     * Unused Imports / Variables
     * -------------------------------------------------------
     */
    'unused-imports/no-unused-imports': 'error',

    'unused-imports/no-unused-vars': [
      'warn',
      {
        vars: 'all',
        varsIgnorePattern: '^_',
        args: 'after-used',
        argsIgnorePattern: '^_',
      },
    ],

    /*
     * -------------------------------------------------------
     * Style
     * -------------------------------------------------------
     */
    'prefer-const': 'error',
    'object-shorthand': 'error',
    'prefer-template': 'error',
  },
};
