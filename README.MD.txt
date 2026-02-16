This project is a simple MCP server made with Node.js. It adds a tool called `save_snippet` to Claude Code. The tool lets Claude save code snippets directly to my computer in a local folder. Each snippet is saved with a name and language so it is easy to find later.

## How to Install
1. Run `npm install`
2. Add the server using the `claude mcp add` command
3. Restart Claude Code and reconnect with `/mcp`

## Example
The save_snippet tool can save a JavaScript snippet like `console.log("Hello world")`.