export default {
  cacheDirectory: "<rootDir>/node_modules/.cache/jest",
  testEnvironment: "node",
  setupFiles: ["<rootDir>/tests/setup.js"],
  transform: {},
  testMatch: ["**/tests/**/*.test.js"],
};