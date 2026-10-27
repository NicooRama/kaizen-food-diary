export default {
  preset: 'ts-jest',
  testEnvironment: 'node',
  modulePathIgnorePatterns: ['<rootDir>/dist/'],
  setupFiles: ['<rootDir>/src/test/setup-env.ts'],
  moduleNameMapper: {
    '^express-jwt$': '<rootDir>/__mocks__/express-jwt.ts',
  },
  testTimeout: 60000
}
