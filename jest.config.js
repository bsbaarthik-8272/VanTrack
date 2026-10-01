module.exports = {
  preset: '@react-native/jest-preset',

  moduleNameMapper: {
    '^@shared/(.*)$': '<rootDir>/src/shared/$1',
  },

  transformIgnorePatterns: [
    `node_modules/(?!(${[
      'react-native',
      '@react-native',
      '@react-navigation',
      'react-native-vector-icons',
      'react-native-safe-area-context',
      'react-native-screens',
      'react-native-gesture-handler',
      'react-native-reanimated',
    ].join('|')})/)`,
  ],
};
