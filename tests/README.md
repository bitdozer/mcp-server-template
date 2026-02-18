# MCP Server Template – Testing Guide

Integration testing setup for the MCP Server Template using Vitest and Execa.

## Overview

The test suite:
- Starts the compiled MCP server as a child process
- Exercises tool discovery and the `hello_world` demonstration tool
- Validates error handling for unknown tools
- Cleans up automatically

## Prerequisites

Build the project before running tests:

```bash
npm run build
```

## Quick Start

### Run All Tests

```bash
npm test
```

### Run Only Integration Tests

```bash
npm run test:integration
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

### Run with Coverage Report

```bash
npm run test:coverage
```

## Test Structure

```
tests/
├── integration/
│   └── integration.test.ts   # Main integration test suite
└── helpers/
    ├── mcp_client.ts          # MCP JSON-RPC communication helper
    └── test_db.ts             # Generic temp-file utilities
```

## What Gets Tested

| Area | Description |
|------|-------------|
| Server lifecycle | Start, MCP handshake, graceful shutdown |
| Tool discovery | `tools/list` returns `hello_world` |
| `hello_world` (no name) | Returns generic greeting |
| `hello_world` (with name) | Returns personalised greeting |
| Error handling | Unknown tool returns `isError: true` |

## Test Execution Flow

```
1. Build project (npm run build)
2. Start MCP server process
3. Wait for server ready signal
4. Initialize MCP protocol session
5. Run tests
6. Close MCP client gracefully
7. Kill server process
```

## Helpers

### `mcp_client.ts`

A lightweight JSON-RPC 2.0 client that communicates with the server over
`stdin`/`stdout`. Key methods:

- `initialize()` – perform the MCP handshake
- `initialized()` – send the required initialized notification
- `listTools()` – call `tools/list`
- `callTool({ name, arguments })` – call `tools/call`
- `close()` – gracefully shut down

### `test_db.ts`

Generic temp-file utilities for tests that need to create and clean up files
on disk. Extend this with your own fixtures when you add tools that read/write
files.

## Extending the Tests

### Add a test for a new tool

```typescript
test('should call my_new_tool', async () => {
  const result = await client.callTool({
    name: 'my_new_tool',
    arguments: { param: 'value' },
  });

  expect(result.isError).toBeFalsy();
  expect(result.content[0].text).toContain('expected output');
});
```

### Run a Single Test

```bash
npx vitest run -t "should return a generic greeting"
```

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Integration Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run build
      - run: npm test
```

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Execa Documentation](https://github.com/sindresorhus/execa)
- [MCP Protocol Specification](https://spec.modelcontextprotocol.io/)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)

## License

MIT
