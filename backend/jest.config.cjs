
module.exports = {
  testEnvironment: 'node',

  transform: {
    '^.+\\.tsx?$': 'babel-jest',
  },

  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },

  moduleFileExtensions: ['ts', 'tsx', 'js', 'json'],

  testMatch: ['**/__tests__/**/*.test.ts'],

  modulePathIgnorePatterns: ['<rootDir>/dist/'],

  clearMocks: true,

  collectCoverage: true,

  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/__tests__/**',
  ],

  coverageDirectory: 'coverage',

  coverageReporters: ['text', 'html'],
};
