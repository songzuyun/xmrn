module.exports = {
  root: true,
  extends: '@react-native-community',
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint'],
  rules: {
    semi: 0,
    'jsx-quotes': [2, 'prefer-single'],
    'react-native/no-inline-styles': 0,
    'react-hooks/exhaustive-deps': 0,
  },
}
