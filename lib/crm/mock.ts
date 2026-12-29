import type { LeadService } from "./service";

/** Accepts the lead, keeps nothing and sends nothing. */
export class MockLeadService implements LeadService {
  async submit() {
    return { ok: true, delivered: false } as const;
  }
}
