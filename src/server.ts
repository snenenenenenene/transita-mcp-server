/**
 * Transita MCP server factory.
 *
 * Builds an McpServer with all Transita tools, resources, and prompts
 * wired to the public Transita JSON API. Used by the stdio CLI entry point
 * (cli.ts). The hosted endpoint at transita.app/api/mcp builds its own server
 * from the same tool contract (contract.ts).
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerMatchVisas } from "./tools/match-visas.js";
import { registerVisaDetails } from "./tools/visa-details.js";
import { registerCompareVisas } from "./tools/compare-visas.js";
import { registerCountryOverview } from "./tools/country-overview.js";
import { registerSearchByNationality } from "./tools/search-by-nationality.js";
import { registerProgrammeStatus } from "./tools/programme-status.js";
import { registerDataTools } from "./tools/data-tools.js";
import { serverInstructions } from "./contract.js";
import { registerResources } from "./resources/index.js";
import { registerPrompts } from "./prompts/index.js";

export const SERVER_NAME = "transita";
export const SERVER_VERSION = "0.3.1";

export function createTransitaMcpServer(): McpServer {
  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION },
    {
      capabilities: { tools: {}, resources: {}, prompts: {}, logging: {} },
      instructions: serverInstructions("the countries in its catalogue"),
    }
  );

  registerMatchVisas(server);
  registerVisaDetails(server);
  registerCompareVisas(server);
  registerCountryOverview(server);
  registerSearchByNationality(server);
  registerProgrammeStatus(server);
  registerDataTools(server);
  registerResources(server);
  registerPrompts(server);

  return server;
}
