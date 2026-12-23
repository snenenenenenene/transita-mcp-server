import { readOnlyAnnotations } from "../annotations.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { fetchJson } from "../api.js";
import { siteUrl } from "../links.js";
import { DATA_TOOLS, TOOLS, dataToolReply } from "../contract.js";

/**
 * list_visas, points_calculator, cost_of_living, rankings and rule_changes.
 * Their data lives in the Transita app, so each call posts its arguments to
 * /api/mcp/tool/<name>, which runs the same function the hosted endpoint
 * calls. The reply text comes from the shared contract.
 */
export function registerDataTools(server: McpServer): void {
  for (const key of DATA_TOOLS) {
    const { name, title, description, inputSchema } = TOOLS[key];
    server.registerTool(
      name,
      { title, description, inputSchema, annotations: readOnlyAnnotations(title) },
      async (args: unknown) =>
        dataToolReply(key, await fetchJson(`/api/mcp/tool/${name}`, { method: "POST", body: args }), siteUrl)
    );
  }
}
