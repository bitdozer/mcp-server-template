import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    testTimeout: 30000, // 30 seconds for integration tests
    hookTimeout: 10000,
    teardownTimeout: 5000,
    // Run tests serially for integration tests to avoid port conflicts
    pool: 'forks',
    fileParallelism: false, // Run test files sequentially
    // Separate integration and unit tests
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'build/',
        'tests/',
      ],
    },
  },
});
