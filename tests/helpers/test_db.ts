import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

/**
 * Test Utilities
 * Generic helpers for managing temporary files and directories used in tests.
 * Extend this file to add test fixtures specific to your MCP server.
 */

export interface TestFile {
  path: string;
  name: string;
}

const testFiles: TestFile[] = [];

/**
 * Build a path for a temporary test file (does not create the file).
 * The file is registered for automatic cleanup via {@link cleanupTestFiles}.
 */
export function createTestFilePath(name: string, ext = 'tmp'): TestFile {
  const testDir = path.join(os.tmpdir(), 'mcp-template-tests');

  if (!fs.existsSync(testDir)) {
    fs.mkdirSync(testDir, { recursive: true });
  }

  const timestamp = Date.now();
  const fileName = `${name}-${timestamp}.${ext}`;
  const filePath = path.join(testDir, fileName);

  const testFile: TestFile = { path: filePath, name: fileName };
  testFiles.push(testFile);

  return testFile;
}

/**
 * Clean up all temporary test files created during the test run.
 */
export function cleanupTestFiles(): void {
  for (const file of testFiles) {
    try {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    } catch (error) {
      console.error(`Failed to cleanup test file ${file.path}:`, error);
    }
  }

  testFiles.length = 0;
}

/**
 * Verify a file exists at the given path.
 */
export function fileExists(filePath: string): boolean {
  return fs.existsSync(filePath);
}

/**
 * Get the size of a file in bytes (returns 0 if it does not exist).
 */
export function getFileSize(filePath: string): number {
  if (!fs.existsSync(filePath)) {
    return 0;
  }
  return fs.statSync(filePath).size;
}

/**
 * Remove the entire temporary test directory created by this helper.
 */
export function cleanupTestDirectory(): void {
  const testDir = path.join(os.tmpdir(), 'mcp-template-tests');

  if (fs.existsSync(testDir)) {
    try {
      const files = fs.readdirSync(testDir);
      for (const file of files) {
        fs.unlinkSync(path.join(testDir, file));
      }
      fs.rmdirSync(testDir);
    } catch (error) {
      console.error('Failed to cleanup test directory:', error);
    }
  }
}
