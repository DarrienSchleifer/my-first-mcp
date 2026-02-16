// ============================================
// My First MCP Server - Code Snippet Saver
// ============================================
// This server provides a tool called "save_snippet" that saves
// code snippets to files on your computer.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "fs";
import path from "path";

// --------------------------------------------
// Configuration
// --------------------------------------------
// This is where snippets will be saved
const SNIPPETS_FOLDER = "C:\\Users\\Darrien Schleifer\\snippets";

// --------------------------------------------
// Helper Functions
// --------------------------------------------

/**
 * Makes a filename safe by replacing spaces and special characters
 * with underscores. Only allows letters, numbers, underscores, and hyphens.
 */
function makeSafeFilename(name) {
  return name
    .replace(/\s+/g, "_")           // Replace spaces with underscores
    .replace(/[^a-zA-Z0-9_-]/g, "_") // Replace other special chars with underscores
    .replace(/_+/g, "_")             // Collapse multiple underscores into one
    .replace(/^_|_$/g, "");          // Remove leading/trailing underscores
}

/**
 * Ensures the snippets folder exists. Creates it if it doesn't.
 */
function ensureFolderExists(folderPath) {
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }
}

// --------------------------------------------
// Create the MCP Server
// --------------------------------------------
// The McpServer class handles all the MCP protocol communication for us.
// We just need to tell it our server's name and version.
const server = new McpServer({
  name: "snippet-saver",
  version: "1.0.0",
});

// --------------------------------------------
// Register the "save_snippet" Tool
// --------------------------------------------
// Tools are functions that Claude can call. We define:
// - The tool name
// - A description (helps Claude understand when to use it)
// - The parameters it accepts (with types and descriptions)
// - The function that runs when the tool is called

server.tool(
  // Tool name
  "save_snippet",

  // Tool description - be clear so Claude knows when to use this tool
  "Saves a code snippet to a file. Use this to save useful code snippets for later reference.",

  // Parameter definitions (Zod schema format)
  {
    name: z.string().describe("A short name for the snippet (e.g., 'navbar', 'login-form')"),
    language: z.string().describe("The programming language (e.g., 'js', 'python', 'html', 'css')"),
    code: z.string().describe("The code snippet to save"),
  },

  // The handler function - this runs when Claude calls the tool
  async ({ name, language, code }) => {
    try {
      // Step 1: Make sure the snippets folder exists
      ensureFolderExists(SNIPPETS_FOLDER);

      // Step 2: Create a safe filename
      // Example: "nav bar" with language "js" becomes "nav_bar.js.txt"
      const safeName = makeSafeFilename(name);
      const safeLanguage = makeSafeFilename(language);
      const filename = `${safeName}.${safeLanguage}.txt`;

      // Step 3: Build the full file path
      const filePath = path.join(SNIPPETS_FOLDER, filename);

      // Step 4: Write the code to the file
      fs.writeFileSync(filePath, code, "utf-8");

      // Step 5: Return a success message
      // The "content" array contains the response shown to the user
      return {
        content: [
          {
            type: "text",
            text: `Snippet saved successfully!\nFile: ${filePath}`,
          },
        ],
      };
    } catch (error) {
      // If something goes wrong, return an error message
      return {
        content: [
          {
            type: "text",
            text: `Error saving snippet: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// --------------------------------------------
// Start the Server
// --------------------------------------------
// MCP servers communicate over "transports". The StdioServerTransport
// uses standard input/output, which is how Claude Code talks to MCP servers.

async function main() {
  // Create the transport (stdin/stdout communication)
  const transport = new StdioServerTransport();

  // Connect the server to the transport and start listening
  await server.connect(transport);

  // Log to stderr (stdout is reserved for MCP protocol messages)
  console.error("Snippet Saver MCP server is running!");
}

// Run the server
main().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
