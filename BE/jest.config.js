module.exports = {
  testEnvironment: 'node',
  coveragePathIgnorePatterns: ['/node_modules/'],
  testMatch: ['**/__tests__/**/*.js', '**/?(*.)+(spec|test).js'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/server.js',
    '!src/**/*.test.js',
    '!src/**/*.spec.js',
    // Exclude old structure (kept temporarily for reference)
    '!src/config/**',
    '!src/controllers/**',
    '!src/middlewares/**',
    '!src/models/**',
    '!src/routes/index.js',
    '!src/routes/authRoutes.js',
    '!src/routes/configRoutes.js',
    '!src/routes/userRoutes.js',
    '!src/services/**',
    '!src/utils/**',
    '!src/validators/**',
    '!src/constant/**',
  ],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
};
