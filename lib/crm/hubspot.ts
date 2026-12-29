import type { Lead } from "../lead";
import type { LeadResult, LeadService } from "./service";

/**
 * HubSpot stub. Not connected in this demo and it makes no network calls.
 *
 * To finish it:
 * 1. Create a private app in HubSpot with the scopes crm.objects.contacts.write
 *    and crm.objects.deals.write. Put its token in HUBSPOT_ACCESS_TOKEN.
 * 2. Create custom deal properties for the values in toDealProperties below.
 * 3. In submit(), upsert the contact by email, then create a deal linked to it.
 *    See the CRM objects guide at developers.hubspot.com for current endpoints.
 * 4. Set a request timeout. Map 4xx to "rejected" and 5xx or timeout to "unavailable".
 * 5. Set LEAD_SERVICE=hubspot.
 */
export class HubSpotLeadService implements LeadService {
  constructor(private readonly token: string | undefined) {}

  async submit(lead: Lead): Promise<LeadResult> {
    if (!this.token) return { ok: false, reason: "unavailable" };
    void toContactProperties(lead);
    void toDealProperties(lead);
    return { ok: false, reason: "unavailable" };
  }
}

export function toContactProperties(lead: Lead) {
  const [firstname = "", ...rest] = lead.name.split(/\s+/);
  return { email: lead.email, firstname, lastname: rest.join(" "), company: lead.company, jobtitle: lead.role };
}

export function toDealProperties(lead: Lead) {
  const loadKw = Number(lead.itLoad) * (lead.itLoadUnit === "MW" ? 1000 : 1);
  return {
    dealname: `Design review: ${lead.company}`,
    alphes_project_type: lead.projectType,
    alphes_product: lead.product,
    alphes_it_load_kw: String(loadKw),
    alphes_rack_density_kw: lead.rackDensity,
    alphes_region: lead.region,
    alphes_timeline: lead.timeline,
    alphes_stage: lead.stage,
    description: lead.notes,
  };
}
