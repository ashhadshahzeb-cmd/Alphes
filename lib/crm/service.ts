import type { Lead } from "../lead";

export type LeadResult = { ok: true; delivered: boolean } | { ok: false; reason: "unavailable" | "rejected" };

/**
 * Implementations must never log, cache or echo personal data.
 * Report failures with a reason code only.
 */
export interface LeadService {
  submit(lead: Lead): Promise<LeadResult>;
}
