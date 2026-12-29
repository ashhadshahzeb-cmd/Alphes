import { z } from "zod";

// Zod otherwise probes for eval, which the content security policy blocks and reports.
z.config({ jitless: true });

const options = <T extends Record<string, string>>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

export const projectTypes = {
  "new-build": "New data center",
  expansion: "More capacity at an existing site",
  retrofit: "Cooling upgrade in an existing hall",
  evaluation: "Comparing options, no site yet",
} as const;
export const regions = {
  "north-america": "North America",
  "latin-america": "Latin America",
  europe: "Europe",
  "middle-east-africa": "Middle East and Africa",
  "asia-pacific": "Asia Pacific",
} as const;
export const timelines = {
  "under-6": "Within 6 months",
  "6-12": "6 to 12 months",
  "12-24": "12 to 24 months",
  "over-24": "More than 24 months",
} as const;
export const stages = {
  concept: "Concept or feasibility",
  design: "Design in progress",
  procurement: "Ready for procurement",
  construction: "Under construction",
} as const;

const choose = (message: string) => ({ error: message });

const positive = (message: string, max: number, tooHigh: string) =>
  z
    .string()
    .trim()
    .min(1, message)
    .refine((v) => /^\d+(\.\d+)?$/.test(v) && Number(v) > 0, "Use digits only, greater than zero. For example 1200.")
    .refine((v) => !(Number(v) > max), tooHigh);

/** One schema for the browser and the server. */
export const leadSchema = z
  .object({
    projectType: z.enum(options(projectTypes), choose("Choose the option closest to your project.")),
    product: z.string().max(80).regex(/^[a-z0-9-]*$/, "Choose a product from the list."),
    itLoad: positive("Enter the IT load you are planning for. An estimate is fine.", 1_000_000, "Enter a load below 1,000,000."),
    itLoadUnit: z.enum(["kW", "MW"]),
    rackDensity: positive("Enter the highest rack density you expect, in kW per rack.", 1000, "Enter a density below 1,000 kW per rack."),
    region: z.enum(options(regions), choose("Choose the region the site is in.")),
    timeline: z.enum(options(timelines), choose("Choose when you need the site running.")),
    stage: z.enum(options(stages), choose("Choose the stage your project is at.")),
    name: z.string().trim().min(1, "Enter your name so we know who to reply to.").max(120, "Use 120 characters or fewer."),
    email: z.string().trim().max(200, "Use 200 characters or fewer.").pipe(z.email("Enter a full email address, such as name@company.com.")),
    company: z.string().trim().min(1, "Enter the company you work for.").max(160, "Use 160 characters or fewer."),
    role: z.string().trim().max(120, "Use 120 characters or fewer."),
    notes: z.string().trim().max(2000, "Use 2,000 characters or fewer."),
  })
  .strict()
  .refine((v) => !(v.itLoadUnit === "MW" && Number(v.itLoad) > 2000), {
    path: ["itLoad"],
    message: "That is over 2,000 MW. Check whether the unit should be kW.",
    when: () => true,
  });

export type Lead = z.infer<typeof leadSchema>;
export type LeadField = keyof Lead;

export const leadSteps: readonly { title: string; fields: readonly LeadField[] }[] = [
  { title: "Project", fields: ["projectType", "product"] },
  { title: "Load and site", fields: ["itLoad", "itLoadUnit", "rackDensity", "region"] },
  { title: "Timing", fields: ["timeline", "stage"] },
  { title: "Your details", fields: ["name", "email", "company", "role", "notes"] },
];
