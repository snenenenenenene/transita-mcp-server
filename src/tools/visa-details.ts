import { readOnlyAnnotations } from "../annotations.js";
import { TOOLS, monthsText, routeRecordLines, dataToolReply, type RouteRecordView, type WorldRouteView } from "../contract.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { fetchJson } from "../api.js";
import type { ChecklistPreview, VisaEntry } from "../types.js";
import { siteUrl } from "../links.js";

interface Response {
  /** Set, with `error`, for a route outside the catalogue. */
  record?: WorldRouteView;
  visa: VisaEntry;
  checklistPreview: ChecklistPreview;
  /** Absent when the API is older than this field. */
  routeRecord?: RouteRecordView;
}

export function registerVisaDetails(server: McpServer): void {
  const { name, title, description, inputSchema } = TOOLS.visa_details;
  server.registerTool(
    name,
    { title, description, inputSchema, annotations: readOnlyAnnotations(title) },
    async ({ visa_id }) => {
      const data = await fetchJson<Response>(
        `/api/visa/${encodeURIComponent(visa_id)}`
      );

      if (data.record) return dataToolReply("get_checklist", { error: "", record: data.record }, siteUrl);
      const v = data.visa;
      const c = data.checklistPreview;
      const paidPlanUrl = siteUrl(c.paidPlanUrl);
      const lines = [
        `${v.countryFlag} ${v.countryName} — ${v.name} (${v.code})`,
        v.description,
        "",
        `Category: ${v.category}`,
        `Processing time: ${v.processingVaries ? v.processingVaries.display : v.processingUnpublished ? "not published" : v.processingTimeMonths ? monthsText(v.processingTimeMonths.min, v.processingTimeMonths.max) : "check the official page"}`,
        `Government fee: ${v.feeVaries ? v.feeVaries.display : v.costUSD === null ? "check the official page" : `$${v.costUSD} USD`}`,
        v.fundsEvidence ? `Proof of funds: ${v.fundsEvidence.display}` : null,
        `Validity: ${v.validityVaries ? v.validityVaries.display : `${v.validityYears} year(s)`}`,
        `Path to PR: ${v.prNotStated ? "not stated" : v.pathToPR === null ? "check the official page" : `${v.pathToPR ? "yes" : "no"}${v.prTimelineYears != null ? ` (~${v.prTimelineYears} years)` : ""}`}`,
        v.requiresEmployerSponsor ? `Requires employer sponsor: yes` : null,
        `Official source: ${v.officialUrl}`,
        ...(v.pendingChanges ?? []).map(
          (p) => `Pending change (${p.status.replace(/_/g, " ")}, not in force): ${p.summary} Source: ${p.sourceUrl} (checked ${p.checkedAt})`
        ),
        "",
        "Document checklist preview (free):",
        `  Start preparing: ${c.leadTime}`,
        `  Ancillary cost: ${c.ancillaryCost}`,
        c.firstSection
          ? `  First section — ${c.firstSection.label}:\n` +
            c.firstSection.docs
              .map((d) => `    • ${d.name} — ${d.where}${d.time ? ` (${d.time})` : ""}${d.cost ? `, ${d.cost}` : ""}`)
              .join("\n")
          : null,
        c.totalSections > 1
          ? `  ${c.totalSections - 1} more section(s) available in the full plan: ${paidPlanUrl}`
          : null,
        ...(data.routeRecord ? routeRecordLines(data.routeRecord) : []),
      ].filter(Boolean);

      return {
        content: [{ type: "text", text: lines.join("\n") }],
        structuredContent: {
          ...data,
          checklistPreview: { ...c, paidPlanUrl },
        } as unknown as Record<string, unknown>,
      };
    }
  );
}
