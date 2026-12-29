"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm, type DefaultValues } from "react-hook-form";
import { leadSchema, leadSteps, projectTypes, regions, stages, timelines, type Lead, type LeadField } from "@/lib/lead";
import { Button, ButtonLink } from "../ui/button";
import { Choices, NotesField, SelectField, TextField } from "./fields";

type Props = { products: readonly { slug: string; name: string }[]; product: string; projectType?: Lead["projectType"] };

export function ReviewForm({ products, product, projectType }: Props) {
  const defaults: DefaultValues<Lead> = { projectType, product, itLoad: "", itLoadUnit: "kW", rackDensity: "", name: "", email: "", company: "", role: "", notes: "" };
  const { register, handleSubmit, trigger, setError, formState: { errors, isSubmitting } } = useForm<Lead>({
    resolver: zodResolver(leadSchema), defaultValues: defaults, mode: "onSubmit", reValidateMode: "onChange",
  });
  // Arriving with the first answer already given, from the homepage, starts at step two.
  const [step, setStep] = useState(projectType ? 1 : 0);
  const [failure, setFailure] = useState("");
  const [sent, setSent] = useState<Lead | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "center" });
  }, [step, sent]);

  const go = (to: number) => {
    moved.current = true;
    setFailure("");
    setStep(to);
  };
  const next = async () => {
    if (await trigger([...leadSteps[step]!.fields], { shouldFocus: true })) go(step + 1);
  };
  const submitLead = async (lead: Lead) => {
    setFailure("");
    try {
      const response = await fetch("/api/design-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...lead, website: honeypot.current?.value ?? "" }),
      });
      const result = (await response.json()) as { ok: boolean; message?: string; fields?: Partial<Record<LeadField, string>> };
      if (result.ok) {
        moved.current = true;
        setSent(lead);
        return;
      }
      const bad = Object.entries(result.fields ?? {}) as [LeadField, string][];
      const at = leadSteps.findIndex((s) => bad.some(([field]) => s.fields.includes(field)));
      if (at >= 0) go(at);
      bad.forEach(([field, message]) => setError(field, { message }));
      setFailure(result.message ?? "The form was not accepted. Check your answers and send it again.");
    } catch {
      setFailure("The form did not reach the server. Check your connection, then send it again. Your answers are still here.");
    }
  };

  if (sent) {
    const productName = products.find((p) => p.slug === sent.product)?.name ?? "Not decided yet";
    const rows: [string, string][] = [
      ["Project type", projectTypes[sent.projectType]], ["Product of interest", productName],
      ["IT load", `${sent.itLoad} ${sent.itLoadUnit}`], ["Rack density", `${sent.rackDensity} kW per rack`], ["Site region", regions[sent.region]],
      ["Target timeline", timelines[sent.timeline]], ["Project stage", stages[sent.stage]],
      ["Name", sent.name], ["Work email", sent.email], ["Company", sent.company], ["Role", sent.role || "Not given"], ["Notes", sent.notes || "None"],
    ];
    return (
      <div>
        <h2 ref={heading} tabIndex={-1} className="type-head text-heading outline-none">Your request is complete</h2>
        <p role="status" className="mt-5 rounded-edge bg-accent p-5 text-lead">This is a demo. Nothing was sent to ALPHES and nothing was stored.</p>
        <dl className="mt-8 border-b border-line">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-x-6 border-t border-line py-3 sm:grid-cols-[13rem_1fr]">
              <dt className="text-muted">{label}</dt>
              <dd className="font-medium wrap-anywhere whitespace-pre-line">{value}</dd>
            </div>
          ))}
        </dl>
        <ButtonLink href="/products" className="mt-8">View products</ButtonLink>
      </div>
    );
  }

  const last = step === leadSteps.length - 1;
  const e = (name: LeadField) => errors[name]?.message;
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void (last ? handleSubmit(submitLead)() : next());
      }}
    >
      <ol aria-label="Progress" className="grid grid-cols-4 gap-1.5">
        {leadSteps.map((s, i) => (
          <li key={s.title} aria-current={i === step ? "step" : undefined} className={`border-t-4 pt-2 text-note ${i <= step ? "border-action" : "border-line text-muted"} ${i === step ? "font-semibold" : ""}`}>
            <span className={i === step ? "" : "max-sm:sr-only"}>{s.title}</span>
            {i < step && <span className="sr-only">, complete</span>}
          </li>
        ))}
      </ol>
      <p className="mt-8 text-muted">Step {step + 1} of {leadSteps.length}</p>
      <h2 ref={heading} tabIndex={-1} className="type-head mt-1 text-heading outline-none">{leadSteps[step]!.title}</h2>
      {failure && <p role="alert" className="mt-5 rounded-edge border-2 border-error bg-panel p-4 font-medium">{failure}</p>}

      {/* Steps stay mounted, so every answer is kept when going back. */}
      <div className="mt-7">
        <div hidden={step !== 0}>
          <div className="grid gap-8">
          <Choices legend="What are you planning?" name="projectType" options={projectTypes} error={e("projectType")} field={register("projectType")} />
          <SelectField label="Product of interest" optional error={e("product")} {...register("product")}>
            <option value="">Not decided yet</option>
            {products.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </SelectField>
          </div>
        </div>
        <div hidden={step !== 1}>
          <div className="grid gap-8">
            <TextField
              label="IT load" hint="An estimate is fine." inputMode="decimal" autoComplete="off" placeholder="1200" error={e("itLoad")} {...register("itLoad")}
              after={
                <select aria-label="IT load unit" {...register("itLoadUnit", { onChange: () => errors.itLoad && void trigger("itLoad") })} className="mt-1.5 min-h-12 rounded-edge border border-ink/40 bg-panel px-4">
                  <option>kW</option>
                  <option>MW</option>
                </select>
              }
            />
            <TextField label="Rack density, kW per rack" hint="Use the highest density you expect." inputMode="decimal" autoComplete="off" placeholder="80" error={e("rackDensity")} {...register("rackDensity")} />
            <Choices legend="Site region" name="region" options={regions} error={e("region")} field={register("region")} />
          </div>
        </div>
        <div hidden={step !== 2}>
          <div className="grid gap-8">
            <Choices legend="When must the site be running?" name="timeline" options={timelines} error={e("timeline")} field={register("timeline")} />
            <Choices legend="What stage is the project at?" name="stage" options={stages} error={e("stage")} field={register("stage")} />
          </div>
        </div>
        <div hidden={step !== 3}>
          <div className="grid gap-6">
            <TextField label="Name" autoComplete="name" error={e("name")} {...register("name")} />
            <TextField label="Work email" type="email" autoComplete="email" error={e("email")} {...register("email")} />
            <TextField label="Company" autoComplete="organization" error={e("company")} {...register("company")} />
            <TextField label="Role" optional autoComplete="organization-title" error={e("role")} {...register("role")} />
            <NotesField label="Notes" optional hint="Site limits, coolant, redundancy or anything else that matters." error={e("notes")} {...register("notes")} />
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>Website<input ref={honeypot} name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="mt-10 flex flex-wrap items-center gap-4">
        {step > 0 && <Button look="outline" onClick={() => go(step - 1)}>Back</Button>}
        <Button type="submit" disabled={isSubmitting}>{last ? (isSubmitting ? "Sending" : "Send request") : `Continue to ${leadSteps[step + 1]!.title.toLowerCase()}`}</Button>
      </div>
      {last && <p className="mt-5 text-note text-muted">Concept demo. Your details are checked by the server, then dropped. They are not sent or stored.</p>}
    </form>
  );
}
