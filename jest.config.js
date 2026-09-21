module.exports = {
  preset: '@react-native/jest-preset',

  moduleNameMapper: {
    '^@shared/(.*)$': '<rootDir>/src/shared/$1',
  },

  transformIgnorePatterns: [
    `node_modules/(?!(${['react-native', '@react-native', 'react-native-vector-icons'].join(
      '|',
    )})/)`,
  ],
};
