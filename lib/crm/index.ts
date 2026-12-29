import "server-only";
import { HubSpotLeadService } from "./hubspot";
import { MockLeadService } from "./mock";
import type { LeadService } from "./service";

/** The only place that picks a CRM. Controlled by LEAD_SERVICE in the environment. */
export function getLeadService(): LeadService {
  return process.env.LEAD_SERVICE === "hubspot"
    ? new HubSpotLeadService(process.env.HUBSPOT_ACCESS_TOKEN)
    : new MockLeadService();
}
