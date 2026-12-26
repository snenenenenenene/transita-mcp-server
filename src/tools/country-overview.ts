import { readOnlyAnnotations } from "../annotations.js";
import { TOOLS, coverageLines, dataToolReply, type CoverageView, type WorldCountryView } from "../contract.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { fetchJson } from "../api.js";
import { siteUrl } from "../links.js";
import type { CountryConfig, VisaEntry } from "../types.js";

interface Response {
  /** Set, with `error`, for a country outside the catalogue. */
  record?: WorldCountryView;
  country: CountryConfig;
  visaCount: number;
  visas: VisaEntry[];
  /** Absent when the API is older than this field. */
  coverage?: CoverageView;
}

export function registerCountryOverview(server: McpServer): void {
  const { name, title, description, inputSchema } = TOOLS.country_overview;
  server.registerTool(
    name,
    { title, description, inputSchema, annotations: readOnlyAnnotations(title) },
    async ({ country_code }) => {
      const data = await fetchJson<Response>(
        `/api/country/${encodeURIComponent(country_code.toLowerCase())}`
      );

      if (data.record) return dataToolReply("list_visas", { error: "", record: data.record }, siteUrl);
      const c = data.country;
      const lines = [
        `${c.flag} ${c.name} (${c.code})${c.isEUMember ? " — EU member" : ""}`,
        c.guideIntro,
        "",
        `Visa pathways supported: ${data.visaCount}`,
        c.prTimelineYears === null || c.citizenshipTimelineYears === null
          ? "PR and citizenship: check the official pages"
          : `PR after: ~${c.prTimelineYears} years · Citizenship after: ~${c.citizenshipTimelineYears} years`,
        "",
        "Score dimensions:",
        ...c.scoreDimensions.map((s) => `  ${s.label}: ${s.score}/100`),
        "",
        "Cost of living (sample cities):",
        ...c.cities.map((city) => `  ${city.city}: ${city.monthlyUSD}${city.note ? ` (${city.note})` : ""}`),
        "",
        "Drawbacks:",
        ...c.drawbacks.map((d) => `  • ${d}`),
        "",
        "Visas available:",
        ...data.visas.map((v) => `  - ${v.code}: ${v.name} (id: ${v.id})`),
        ...(data.coverage ? coverageLines(data.coverage) : []),
      ];

      return {
        content: [{ type: "text", text: lines.join("\n") }],
        structuredContent: data as unknown as Record<string, unknown>,
      };
    }
  );
}
