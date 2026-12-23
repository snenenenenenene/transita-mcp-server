import { readOnlyAnnotations } from "../annotations.js";
import { TOOLS, nationalityToSlug } from "../contract.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { fetchJson } from "../api.js";
import type { NationalityPageData } from "../types.js";
import { siteUrl } from "../links.js";

interface NationalityResponse {
  nationality: NationalityPageData;
}

interface NationalitiesIndex {
  count: number;
  nationalities: { slug: string; nationality: string; country: string; flag: string }[];
}

export function registerSearchByNationality(server: McpServer): void {
  const { name, title, description, inputSchema } = TOOLS.search_by_nationality;
  server.registerTool(
    name,
    { title, description, inputSchema, annotations: readOnlyAnnotations(title) },
    async ({ nationality }) => {
      const slug = nationalityToSlug(nationality);
      try {
        const data = await fetchJson<NationalityResponse>(
          `/api/nationality/${encodeURIComponent(slug)}`
        );
        const n = data.nationality;
        const lines = [
          `${n.flag} ${n.headline}`,
          "",
          n.intro,
          "",
          "Top destinations:",
          ...n.topDestinations.map(
            (d, i) =>
              `  ${i + 1}. ${d.flag} ${d.country} — ${d.visaName}\n     ${d.why}`
          ),
          "",
          ...(n.keyStats.length
            ? ["Key stats:", ...n.keyStats.map((s) => `  ${s.value} — ${s.label}`), ""]
            : []),
          ...(n.faq.length
            ? ["FAQ:", ...n.faq.slice(0, 3).map((f) => `  Q: ${f.q}\n  A: ${f.a}`)]
            : []),
          "",
          `More: ${siteUrl(`/from/${n.slug}`)}`,
        ];

        return {
          content: [{ type: "text", text: lines.join("\n") }],
          structuredContent: data as unknown as Record<string, unknown>,
        };
      } catch (err) {
        const index = await fetchJson<NationalitiesIndex>(`/api/nationalities`);
        const available = index.nationalities
          .map((n) => `${n.flag} ${n.nationality} (${n.slug})`)
          .join(", ");
        const message =
          `No curated guidance for "${nationality}" yet. ` +
          `Try transita_match_visas with citizenship="${nationality}" instead, or pick a curated nationality:\n\n${available}`;
        return {
          content: [{ type: "text", text: message }],
          isError: false,
          structuredContent: {
            error: (err as Error).message,
            availableSlugs: index.nationalities.map((n) => n.slug),
          },
        };
      }
    }
  );
}
