import { readOnlyAnnotations } from "../annotations.js";
import { TOOLS, monthsText } from "../contract.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { fetchJson } from "../api.js";
import type { VisaEntry } from "../types.js";

interface Response {
  /** Set, with the text to show, when a route outside the catalogue is compared. */
  records?: unknown[];
  error?: string;
  visas: VisaEntry[];
  deltas: {
    fastestProcessing: string;
    lowestCost: string;
    longestValidity: string;
    pathToPR: string[];
  };
}

export function registerCompareVisas(server: McpServer): void {
  const { name, title, description, inputSchema } = TOOLS.compare_visas;
  server.registerTool(
    name,
    { title, description, inputSchema, annotations: readOnlyAnnotations(title) },
    async ({ visa_ids }) => {
      const ids = visa_ids.map((s) => s.trim()).filter(Boolean);
      const data = await fetchJson<Response>(
        `/api/compare?ids=${ids.map(encodeURIComponent).join(",")}`
      );

      if (data.records) return { content: [{ type: "text", text: data.error ?? "" }], structuredContent: { records: data.records } };
      const idToVisa = new Map(data.visas.map((v) => [v.id, v]));
      const named = (id: string) => {
        const v = idToVisa.get(id);
        return v ? `${v.countryFlag} ${v.countryName} ${v.code}` : id;
      };

      const lines = [
        `Comparing ${data.visas.length} visa pathways:`,
        ...data.visas.map(
          (v) =>
            `\n${v.countryFlag} ${v.countryName} — ${v.name} (${v.code})\n` +
            `  Processing: ${v.processingVaries ? v.processingVaries.display : v.processingUnpublished ? "not published" : v.processingTimeMonths ? monthsText(v.processingTimeMonths.min, v.processingTimeMonths.max) : "check the official page"}\n` +
            `  Cost: ${v.feeVaries ? v.feeVaries.display : v.costUSD === null ? "check the official page" : `$${v.costUSD} USD`}\n` +
            `  Validity: ${v.validityVaries ? v.validityVaries.display : `${v.validityYears} year(s)`}\n` +
            `  Path to PR: ${v.prNotStated ? "not stated" : v.pathToPR === null ? "check the official page" : v.pathToPR ? `yes${v.prTimelineYears != null ? ` (~${v.prTimelineYears}y)` : ""}` : "no"}`
        ),
        "",
        "Deltas:",
        `  Fastest processing: ${named(data.deltas.fastestProcessing)}`,
        `  Lowest cost: ${named(data.deltas.lowestCost)}`,
        `  Longest validity: ${named(data.deltas.longestValidity)}`,
        data.deltas.pathToPR.length
          ? `  Path to PR: ${data.deltas.pathToPR.map(named).join(", ")}`
          : `  Path to PR: none of the compared options${data.visas.some((v) => v.prNotStated) ? " states one" : ""}`,
      ];

      return {
        content: [{ type: "text", text: lines.join("\n") }],
        structuredContent: data as unknown as Record<string, unknown>,
      };
    }
  );
}
