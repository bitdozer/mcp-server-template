#!/usr/bin/env node

/**
 * MCP Server Template
 * A minimal Model Context Protocol server with a demonstration "hello_world" tool.
 * Replace or extend the tool definitions and handlers below to build your own server.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

// ---------------------------------------------------------------------------
// Zod schemas for tool inputs
// ---------------------------------------------------------------------------

const HelloWorldSchema = z.object({
  name: z.string().optional().describe("Optional name to greet"),
});

// ---------------------------------------------------------------------------
// MCP server instance
// ---------------------------------------------------------------------------

const server = new Server(
  {
    name: "mcp-server-template",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// ---------------------------------------------------------------------------
// List available tools
// ---------------------------------------------------------------------------

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "hello_world",
        description:
          "A demonstration tool that returns a friendly greeting. " +
          "Replace this with your own tool implementations.",
        inputSchema: {
          type: "object",
          properties: {
            name: {
              type: "string",
              description: "Optional name to include in the greeting",
            },
          },
          required: [],
        },
      },
    ],
  };
});

// ---------------------------------------------------------------------------
// Handle tool calls
// ---------------------------------------------------------------------------

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    const { name, arguments: args } = request.params;

    switch (name) {
      case "hello_world": {
        const { name: greeting } = HelloWorldSchema.parse(args ?? {});
        const message = greeting
          ? `Hello, ${greeting}! Welcome to the MCP Server Template.`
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

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text",
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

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
