import { describe, test, expect, beforeAll, afterAll } from 'vitest';
import { execa, type ResultPromise } from 'execa';
import * as path from 'path';
import { MCPClient, waitForServerReady } from '../helpers/mcp_client.js';

describe('MCP Server Template Integration Tests', () => {
  let serverProcess: ResultPromise;
  let client: MCPClient;

  beforeAll(async () => {
    const serverPath = path.resolve('build/server.js');

    console.log('Starting MCP server...');

    serverProcess = execa('node', [serverPath], {
      stdio: ['pipe', 'pipe', 'pipe'],
      env: { NODE_ENV: 'test' },
    });

    await waitForServerReady(serverProcess);
    console.log('MCP server ready');

    client = new MCPClient(serverProcess);

    const initResult = await client.initialize();
    console.log('MCP session initialized:', initResult);

    await client.initialized();
  });

  afterAll(async () => {
    console.log('Cleaning up...');

    if (client) {
      await client.close();
    }

    if (serverProcess && !serverProcess.killed) {
      serverProcess.kill('SIGTERM');
    }
  });

  // ---------------------------------------------------------------------------
  // Tool discovery
  // ---------------------------------------------------------------------------

  test('should list available tools', async () => {
    const result = await client.listTools();

    expect(result).toHaveProperty('tools');
    expect(Array.isArray(result.tools)).toBe(true);
    expect(result.tools.length).toBeGreaterThan(0);

    const toolNames = result.tools.map((t: any) => t.name);
    expect(toolNames).toContain('hello_world');

    console.log(`✓ Found ${result.tools.length} tool(s):`, toolNames.join(', '));
  });

  // ---------------------------------------------------------------------------
  // hello_world tool
  // ---------------------------------------------------------------------------

  test('should return a generic greeting when no name is provided', async () => {
    const result = await client.callTool({
      name: 'hello_world',
      arguments: {},
    });

    expect(result).toHaveProperty('content');
    expect(result.isError).toBeFalsy();
    expect(result.content[0].type).toBe('text');
    expect(result.content[0].text).toContain('Hello, World!');

    console.log('✓ Generic greeting:', result.content[0].text);
  });

  test('should return a personalised greeting when a name is provided', async () => {
    const result = await client.callTool({
      name: 'hello_world',
      arguments: { name: 'Alice' },
    });

    expect(result).toHaveProperty('content');
    expect(result.isError).toBeFalsy();
    expect(result.content[0].text).toContain('Hello, Alice!');

    console.log('✓ Personalised greeting:', result.content[0].text);
  });

  // ---------------------------------------------------------------------------
  // Error handling
  // ---------------------------------------------------------------------------

  test('should return an error response for an unknown tool', async () => {
    const result = await client.callTool({
      name: 'nonexistent_tool',
      arguments: {},
    });

    expect(result).toHaveProperty('isError', true);
    expect(result.content[0].text).toContain('Unknown tool');

    console.log('✓ Error handling verified');
  });
});
