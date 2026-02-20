#!/usr/bin/env node

/**
 * MCP Server Template
 * A minimal Model Context Protocol server with a demonstration "hello_world" tool.
 * Replace or extend the tool definitions and handlers below to build your own server.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// ---------------------------------------------------------------------------
// MCP server instance
// ---------------------------------------------------------------------------

const server = new McpServer({
  name: "mcp-server-template",
  version: "1.0.0",
});

// ---------------------------------------------------------------------------
// Tool registrations
// ---------------------------------------------------------------------------

server.registerTool(
  "hello_world",
  {
    description:
      "A demonstration tool that returns a friendly greeting. " +
      "Replace this with your own tool implementations.",
    inputSchema: {
      name: z.string().optional().describe("Optional name to include in the greeting"),
    },
  },
  ({ name }) => {
    const message = name
      ? `Hello, ${name}! Welcome to the MCP Server Template.`
      : "Hello, World! Welcome to the MCP Server Template.";

    return {
      content: [
        {
          type: "text",
          text: message,
        },
      ],
    };
  }
);

// ---------------------------------------------------------------------------
// Start the server
// ---------------------------------------------------------------------------

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP Server Template running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
