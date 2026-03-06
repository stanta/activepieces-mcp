import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";
import axios, { AxiosInstance } from "axios";

const API_KEY = process.env.ACTIVEPIECES_API_KEY;
const API_URL = process.env.ACTIVEPIECES_API_URL || "https://cloud.activepieces.com/api";

if (!API_KEY) {
  console.error("ACTIVEPIECES_API_KEY environment variable is required");
  process.exit(1);
}

class ActivePiecesClient {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_URL,
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
    });
  }

  async request(method: string, url: string, params?: any, data?: any) {
    try {
      const response = await this.axiosInstance.request({
        method,
        url,
        params,
        data,
      });
      return response.data;
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        throw new McpError(
          ErrorCode.InternalError,
          `ActivePieces API error: ${error.response?.data?.message || error.message}`
        );
      }
      throw error;
    }
  }
}

const client = new ActivePiecesClient();

const server = new Server(
  {
    name: "activepieces-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "list_projects",
        description: "List projects",
        inputSchema: {
          type: "object",
          properties: {
            limit: { type: "number", description: "Limit the number of results" },
            cursor: { type: "string", description: "Cursor for pagination" },
          },
        },
      },
      {
        name: "get_project",
        description: "Get a project by ID",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "The ID of the project" },
          },
          required: ["id"],
        },
      },
      {
        name: "list_flows",
        description: "List flows in a project",
        inputSchema: {
          type: "object",
          properties: {
            projectId: { type: "string", description: "The ID of the project" },
            folderId: { type: "string", description: "Optional folder ID to filter flows" },
            limit: { type: "number", description: "Limit the number of results" },
            cursor: { type: "string", description: "Cursor for pagination" },
          },
          required: ["projectId"],
        },
      },
      {
        name: "get_flow",
        description: "Get a flow by ID",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "The ID of the flow" },
          },
          required: ["id"],
        },
      },
      {
        name: "create_flow",
        description: "Create a new flow",
        inputSchema: {
          type: "object",
          properties: {
            projectId: { type: "string", description: "The ID of the project" },
            displayName: { type: "string", description: "The display name of the flow" },
            folderId: { type: "string", description: "Optional folder ID" },
          },
          required: ["projectId", "displayName"],
        },
      },
      {
        name: "delete_flow",
        description: "Delete a flow",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "The ID of the flow" },
          },
          required: ["id"],
        },
      },
      {
        name: "list_folders",
        description: "List folders in a project",
        inputSchema: {
          type: "object",
          properties: {
            projectId: { type: "string", description: "The ID of the project" },
            limit: { type: "number", description: "Limit the number of results" },
            cursor: { type: "string", description: "Cursor for pagination" },
          },
          required: ["projectId"],
        },
      },
      {
        name: "create_folder",
        description: "Create a new folder",
        inputSchema: {
          type: "object",
          properties: {
            projectId: { type: "string", description: "The ID of the project" },
            displayName: { type: "string", description: "The display name of the folder" },
          },
          required: ["projectId", "displayName"],
        },
      },
      {
        name: "delete_folder",
        description: "Delete a folder",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "The ID of the folder" },
          },
          required: ["id"],
        },
      },
      {
        name: "list_flow_runs",
        description: "List flow runs in a project",
        inputSchema: {
          type: "object",
          properties: {
            projectId: { type: "string", description: "The ID of the project" },
            flowId: { type: "string", description: "Optional flow ID to filter runs" },
            status: { type: "string", description: "Optional status to filter runs" },
            limit: { type: "number", description: "Limit the number of results" },
            cursor: { type: "string", description: "Cursor for pagination" },
          },
          required: ["projectId"],
        },
      },
      {
        name: "get_flow_run",
        description: "Get a flow run by ID",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "The ID of the flow run" },
          },
          required: ["id"],
        },
      },
      {
        name: "list_app_connections",
        description: "List app connections in a project",
        inputSchema: {
          type: "object",
          properties: {
            projectId: { type: "string", description: "The ID of the project" },
            limit: { type: "number", description: "Limit the number of results" },
            cursor: { type: "string", description: "Cursor for pagination" },
          },
          required: ["projectId"],
        },
      },
      {
        name: "list_tables",
        description: "List tables in a project",
        inputSchema: {
          type: "object",
          properties: {
            projectId: { type: "string", description: "The ID of the project" },
            limit: { type: "number", description: "Limit the number of results" },
            cursor: { type: "string", description: "Cursor for pagination" },
          },
          required: ["projectId"],
        },
      },
      {
        name: "list_records",
        description: "List records in a table",
        inputSchema: {
          type: "object",
          properties: {
            tableId: { type: "string", description: "The ID of the table" },
            limit: { type: "number", description: "Limit the number of results" },
            cursor: { type: "string", description: "Cursor for pagination" },
          },
          required: ["tableId"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "list_projects": {
      const { limit, cursor } = args as any;
      const data = await client.request("GET", "/v1/projects", { limit, cursor });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
    case "get_project": {
      const { id } = args as any;
      const data = await client.request("GET", `/v1/projects/${id}`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
    case "list_flows": {
      const { projectId, folderId, limit, cursor } = args as any;
      const data = await client.request("GET", "/v1/flows", { projectId, folderId, limit, cursor });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
    case "get_flow": {
      const { id } = args as any;
      const data = await client.request("GET", `/v1/flows/${id}`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
    case "create_flow": {
      const { projectId, displayName, folderId } = args as any;
      const data = await client.request("POST", "/v1/flows", undefined, { projectId, displayName, folderId });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
    case "delete_flow": {
      const { id } = args as any;
      await client.request("DELETE", `/v1/flows/${id}`);
      return { content: [{ type: "text", text: `Flow ${id} deleted successfully` }] };
    }
    case "list_folders": {
      const { projectId, limit, cursor } = args as any;
      const data = await client.request("GET", "/v1/folders", { projectId, limit, cursor });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
    case "create_folder": {
      const { projectId, displayName } = args as any;
      const data = await client.request("POST", "/v1/folders", undefined, { projectId, displayName });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
    case "delete_folder": {
      const { id } = args as any;
      await client.request("DELETE", `/v1/folders/${id}`);
      return { content: [{ type: "text", text: `Folder ${id} deleted successfully` }] };
    }
    case "list_flow_runs": {
      const { projectId, flowId, status, limit, cursor } = args as any;
      const data = await client.request("GET", "/v1/flow-runs", { projectId, flowId, status, limit, cursor });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
    case "get_flow_run": {
      const { id } = args as any;
      const data = await client.request("GET", `/v1/flow-runs/${id}`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
    case "list_app_connections": {
      const { projectId, limit, cursor } = args as any;
      const data = await client.request("GET", "/v1/app-connections", { projectId, limit, cursor });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
    case "list_tables": {
      const { projectId, limit, cursor } = args as any;
      const data = await client.request("GET", "/v1/tables", { projectId, limit, cursor });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
    case "list_records": {
      const { tableId, limit, cursor } = args as any;
      const data = await client.request("GET", "/v1/records", { tableId, limit, cursor });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
    default:
      throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("ActivePieces MCP server running on stdio");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
