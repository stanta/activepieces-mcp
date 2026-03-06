# ActivePieces MCP Server


This is an MCP server for the ActivePieces API, allowing AI agents to interact with ActivePieces flows, folders, runs, and more.

## !!! IMPORTANT !!!
Not tested yet, because functionality of API keys didn't realized in ActivePieces, waiting for updates.

## Features

- **Project Management**: List and get project details.
- **Flow Management**: List, get, create, and delete flows.
- **Folder Management**: List, create, and delete folders.
- **Flow Runs**: List and get flow run details.
- **App Connections**: List app connections.
- **Tables & Records**: List tables and records.

## Setup

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Build the project**:
    ```bash
    npm run build
    ```

3.  **Configure the MCP server**:
    Add the configuration from `example.mcp.json` to your MCP client configuration (e.g., Claude Desktop config), replacing `YOUR_API_KEY_HERE` with your actual ActivePieces API key.

## Environment Variables

- `ACTIVEPIECES_API_KEY`: Your ActivePieces API key (required).
- `ACTIVEPIECES_API_URL`: The base URL for the ActivePieces API (optional, defaults to `https://cloud.activepieces.com/api`).

## Development

To run the server in development mode with `tsx`:
```bash
ACTIVEPIECES_API_KEY=your_key npm run dev
```
