import { readOnlyAnnotations } from "../annotations.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { fetchJson } from "../api.js";
import type { VisaPath } from "../types.js";
import { siteUrl } from "../links.js";
import { TOOLS, matchVisasReply, toQuizAnswers, type DestinationCoverage } from "../contract.js";

interface MatchResponse {
  results: VisaPath[];
  isFast: boolean;
  /** Absent on servers older than the destination registry. */
  destinationCoverage?: DestinationCoverage;
}

export function registerMatchVisas(server: McpServer): void {
  const { name, title, description, inputSchema } = TOOLS.match_visas;
  server.registerTool(
    name,
    { title, description, inputSchema, annotations: readOnlyAnnotations(title) },
    async (args) => {
      const data = await fetchJson<MatchResponse>("/api/match/fast", {
        method: "POST",
        body: toQuizAnswers(args),
      });
      return matchVisasReply(data.results, args.citizenship, siteUrl, data.destinationCoverage);
    }
  );
}
