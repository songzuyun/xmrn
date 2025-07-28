module.exports = {
  root: true,
  extends: '@react-native',
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint'],
  rules: {
    semi: 0,
    'jsx-quotes': [2, 'prefer-single'],
    'react-native/no-inline-styles': 0,
    'react-hooks/exhaustive-deps': 0,
    // TypeScript 相关规则 - 只对暂存区文件严格检查
    '@typescript-eslint/no-unused-vars': 'error',
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-non-null-assertion': 'warn',
    // 代码风格规则
    'prefer-const': 'error',
    'no-var': 'error',
    'no-console': 0,
    'no-debugger': 'error',
    'no-unused-expressions': 'error',
    'no-duplicate-imports': 'error',
    'no-unused-vars': 'off', // 使用 TypeScript 版本
    // 禁用可能不存在的规则
    'react/no-unstable-nested-components': 'off',
    // 放宽一些规则以避免误报
    'react-hooks/rules-of-hooks': 'warn',
    'react-native/no-unused-styles': 'warn',
  },
  ignorePatterns: [
    '.lintstagedrc.js',
    '.prettierrc.js',
    'babel.config.*.js',
    'metro.config.js',
    'jest.config.js',
    'node_modules/**/*',
    '**/*.d.ts',
  ],
}
