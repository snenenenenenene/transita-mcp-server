import { readOnlyAnnotations } from "../annotations.js";
import { TOOLS, dataToolReply, type WorldReply } from "../contract.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { fetchJson } from "../api.js";
import { siteUrl } from "../links.js";

interface Response {
  visaId: string;
  visaName: string;
  code: string;
  countryName: string;
  countryFlag: string;
  displayName: string;
  status: string;
  lastEventAt: string | null;
  lastEventSummary: string | null;
  lastCutoffScore: number | null;
  nextExpected: string | null;
  sourceUrl: string;
  fetchedAt: string;
}

const isoDate = (v: string | null): string | null =>
  v ? new Date(v).toISOString().slice(0, 10) : null;

export function registerProgrammeStatus(server: McpServer): void {
  const { name, title, description, inputSchema } = TOOLS.programme_status;
  server.registerTool(
    name,
    { title, description, inputSchema, annotations: readOnlyAnnotations(title) },
    async ({ visa_id }) => {
      const s = await fetchJson<Response | WorldReply>(
        `/api/programme-status?visaId=${encodeURIComponent(visa_id)}`
      );

      if ("record" in s) return dataToolReply("get_checklist", s, siteUrl);
      const lines = [
        `${s.countryFlag} ${s.countryName}: ${s.visaName} (${s.code})`,
        `Programme: ${s.displayName}`,
        `Status: ${s.status.toUpperCase()}`,
        s.lastEventSummary ? `Last recorded: ${s.lastEventSummary}` : null,
        s.lastEventAt ? `Last event: ${isoDate(s.lastEventAt)}` : null,
        s.lastCutoffScore != null ? `Last cutoff score: ${s.lastCutoffScore}` : null,
        s.nextExpected ? `Next expected: ${s.nextExpected}` : null,
        `Source: ${s.sourceUrl}`,
        `Data fetched: ${isoDate(s.fetchedAt)}`,
        `Full pathway: ${siteUrl(`/path/${s.visaId}`)}`,
      ].filter(Boolean);

      return {
        content: [{ type: "text", text: lines.join("\n") }],
        structuredContent: s as unknown as Record<string, unknown>,
      };
    }
  );
}
