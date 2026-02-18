import { type ResultPromise } from 'execa';

/**
 * MCP Protocol Client Helper
 * Handles JSON-RPC 2.0 communication with MCP server over stdio
 */

interface JSONRPCRequest {
  jsonrpc: '2.0';
  id: number | string;
  method: string;
  params?: any;
}

interface JSONRPCResponse {
  jsonrpc: '2.0';
  id: number | string;
  result?: any;
  error?: {
    code: number;
    message: string;
    data?: any;
  };
}

interface MCPToolCall {
  name: string;
  arguments: Record<string, any>;
}

export class MCPClient {
  private requestId = 0;
  private pendingRequests = new Map<number, {
    resolve: (value: any) => void;
    reject: (error: Error) => void;
  }>();
  private buffer = '';

  constructor(private process: ResultPromise) {
    this.setupListeners();
  }

  private setupListeners() {
    // Parse stdout for JSON-RPC responses
    this.process.stdout?.on('data', (chunk: Buffer) => {
      this.buffer += chunk.toString();
      this.processBuffer();
    });

    this.process.stderr?.on('data', (chunk: Buffer) => {
      // Server logs go to stderr, we can ignore or log them
      const msg = chunk.toString().trim();
      if (msg && !msg.includes('MCP Server Template running')) {
        console.error('[MCP Server Error]:', msg);
      }
    });
  }

  private processBuffer() {
    // Process complete JSON-RPC messages from buffer
    const lines = this.buffer.split('\n');
    this.buffer = lines.pop() || ''; // Keep incomplete line in buffer

    for (const line of lines) {
      if (!line.trim()) continue;
      
      try {
        const response: JSONRPCResponse = JSON.parse(line);
        const pending = this.pendingRequests.get(response.id as number);
        
        if (pending) {
          this.pendingRequests.delete(response.id as number);
          
          if (response.error) {
            pending.reject(new Error(`MCP Error: ${response.error.message}`));
          } else {
            pending.resolve(response.result);
          }
        }
      } catch (error) {
        console.error('Failed to parse JSON-RPC response:', line, error);
      }
    }
  }

  /**
   * Send a JSON-RPC request and wait for response
   */
  private async sendRequest(method: string, params?: any): Promise<any> {
    const id = ++this.requestId;
    
    const request: JSONRPCRequest = {
      jsonrpc: '2.0',
      id,
      method,
      params,
    };

    return new Promise((resolve, reject) => {
      this.pendingRequests.set(id, { resolve, reject });
      
      // Send request
      const message = JSON.stringify(request) + '\n';
      this.process.stdin?.write(message);

      // Timeout after 10 seconds
      setTimeout(() => {
        if (this.pendingRequests.has(id)) {
          this.pendingRequests.delete(id);
          reject(new Error(`Request timeout: ${method}`));
        }
      }, 10000);
    });
  }

  /**
   * Initialize MCP session
   */
  async initialize(): Promise<any> {
    return this.sendRequest('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {
        roots: {
          listChanged: false,
        },
      },
      clientInfo: {
        name: 'vitest-integration-test',
        version: '1.0.0',
      },
    });
  }

  /**
   * Send initialized notification (required after initialize)
   */
  async initialized(): Promise<void> {
    // This is a notification, not a request, so no response expected
    const notification = {
      jsonrpc: '2.0',
      method: 'notifications/initialized',
    };
    this.process.stdin?.write(JSON.stringify(notification) + '\n');
    
    // Small delay to ensure server processes it
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  /**
   * List available tools
   */
  async listTools(): Promise<any> {
    return this.sendRequest('tools/list', {});
  }

  /**
   * Call a tool
   */
  async callTool(toolCall: MCPToolCall): Promise<any> {
    return this.sendRequest('tools/call', {
      name: toolCall.name,
      arguments: toolCall.arguments,
    });
  }

  /**
   * Gracefully close the connection
   */
  async close(): Promise<void> {
    this.process.stdin?.end();
    
    // Wait a bit for graceful shutdown
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Kill if still running
    if (!this.process.killed) {
      this.process.kill('SIGTERM');
    }
  }
}

/**
 * Wait for server to be ready by looking for startup message
 */
export async function waitForServerReady(process: ResultPromise, timeoutMs = 5000): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Server startup timeout'));
    }, timeoutMs);

    const checkOutput = (chunk: Buffer) => {
      const output = chunk.toString();
      if (output.includes('MCP Server Template running on stdio')) {
        clearTimeout(timeout);
        process.stderr?.off('data', checkOutput);
        resolve();
      }
    };

    process.stderr?.on('data', checkOutput);
    
    process.catch((error: Error) => {
      clearTimeout(timeout);
      reject(error);
    });
  });
}
