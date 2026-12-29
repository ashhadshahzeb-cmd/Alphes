import { NextResponse, type NextRequest } from "next/server";
import { products } from "@/lib/cms";
import { getLeadService } from "@/lib/crm";
import { leadSchema } from "@/lib/lead";
import { isRateLimited } from "@/lib/rate-limit";

const MAX_BYTES = 16_000;
const fail = (status: number, message: string, fields?: Record<string, string>) =>
  NextResponse.json({ ok: false, message, ...(fields ? { fields } : {}) }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && URL.canParse(origin) && new URL(origin).host !== request.headers.get("host")) {
    return fail(403, "This form only accepts requests from this site.");
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return fail(415, "Send the form as JSON.");
  }

  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (isRateLimited(address, Number(process.env.LEAD_RATE_LIMIT) || 10)) {
    return fail(429, "Too many requests from this network. Wait 10 minutes, then send the form again.");
  }

  const text = await request.text();
  if (text.length > MAX_BYTES) return fail(413, "The form is too long. Shorten your notes and send it again.");

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return fail(400, "The form could not be read. Reload the page and try again.");
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return fail(400, "The form could not be read. Reload the page and try again.");
  }

  const { website, ...answers } = body as Record<string, unknown>;
  // Honeypot. People never see this field, so a value means a bot. Answer as normal and drop it.
  if (typeof website === "string" && website !== "") {
    return NextResponse.json({ ok: true, delivered: false }, { headers: { "Cache-Control": "no-store" } });
  }

  const parsed = leadSchema.safeParse(answers);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fields[key] ??= issue.message;
    }
    return fail(422, "Some answers need another look.", fields);
  }
  if (parsed.data.product && !(await products.get(parsed.data.product))) {
    return fail(422, "Some answers need another look.", { product: "Choose a product from the list." });
  }

  const result = await getLeadService().submit(parsed.data);
  if (!result.ok) return fail(503, "The form cannot be sent right now. Your answers are still here, so try again in a few minutes.");
  return NextResponse.json({ ok: true, delivered: result.delivered }, { headers: { "Cache-Control": "no-store" } });
}
