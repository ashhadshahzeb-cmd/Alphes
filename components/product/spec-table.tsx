"use client";
import { categories, coolingTypes, type Product, type SpecGroup } from "@/lib/products.types";
import { SampleTag } from "../ui/tag";
import { useUnits, Value } from "../ui/units";
import { formatValue, unitLabel } from "@/lib/units";

/** Every product shares these rows, so any two can be compared line by line. */
export function commonSpecs(p: Product): SpecGroup[] {
  const { powerInput: power } = p;
  return [
    {
      title: "Performance",
      rows: [
        { label: p.capacityLabel, value: p.capacityRange },
        { label: "Cooling type", value: coolingTypes[p.coolingType] },
        { label: "Operating temperature, ambient", value: p.operatingTemperature },
        { label: "Redundancy options", value: p.redundancyOptions.join(", ") },
      ],
    },
    {
      title: "Physical",
      rows: [
        { label: "Width", value: p.dimensions.width },
        { label: "Depth", value: p.dimensions.depth },
        { label: "Height", value: p.dimensions.height },
        { label: "Weight, dry", value: p.weight },
      ],
    },
    {
      title: "Power input",
      rows: [
        { label: "Voltage", value: power.voltage },
        { label: "Supply", value: `${power.phases === 3 ? "Three" : "Single"} phase, ${power.frequency}` },
        ...(power.load ? [{ label: "Maximum load", value: power.load }] : []),
      ],
    },
  ];
}

export function SpecTable({ product }: { product: Product }) {
  const { system } = useUnits();
  const [performance, ...rest] = commonSpecs(product);
  const groups = [performance!, ...product.specGroups, ...rest];
  return (
    <table className="w-full text-left">
      <caption className="pb-4 text-left">
        <span className="flex flex-wrap items-center gap-3">
          <span className="type-title text-title">{product.name}</span>
          {product.isSampleData && <SampleTag />}
        </span>
      </caption>
      <thead className="sr-only">
        <tr><th scope="col">Specification</th><th scope="col">Value</th><th scope="col">Unit</th></tr>
      </thead>
      {groups.map((g) => (
        <tbody key={g.title}>
          <tr className="border-t border-ink">
            <th colSpan={3} scope="colgroup" className="pt-3 pb-2 font-semibold">{g.title}</th>
          </tr>
          {g.rows.map((r) => (
            <tr key={r.label} className="border-t border-line align-baseline">
              <th scope="row" className="w-[46%] py-2.5 pr-4 font-normal text-muted">{r.label}</th>
              {typeof r.value === "string" ? (
                <td colSpan={2} className="py-2.5 font-mono text-[0.9375rem]">{r.value}</td>
              ) : (
                <>
                  <td className="py-2.5 pr-3 font-mono text-[0.9375rem]">{formatValue(r.value, system)}</td>
                  <td className="w-[18%] py-2.5 font-mono text-[0.9375rem] text-muted">{unitLabel(r.value.unit, system)}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
}

export function CompareTable({ products }: { products: readonly Product[] }) {
  const specs = products.map((p) => commonSpecs(p).flatMap((g) => g.rows));
  const labels = [
    ...new Set(["Category", "Capacity", ...specs.flatMap((rows, i) => rows.map((r) => r.label).filter((l) => l !== products[i]!.capacityLabel))]),
  ];
  return (
    <table className="w-full min-w-[40rem] table-fixed text-left">
      <caption className="sr-only">Side by side comparison. All values are sample data.</caption>
      <thead>
        <tr className="border-b border-ink align-bottom">
          <td className="w-44 py-3" />
          {products.map((p) => (
            <th key={p.slug} scope="col" className="type-title py-3 pr-5 text-title">{p.name}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {labels.map((label) => (
          <tr key={label} className="border-b border-line align-baseline">
            <th scope="row" className="py-2.5 pr-4 font-normal text-muted">{label}</th>
            {products.map((p, i) => {
              const row = specs[i]!.find((r) => r.label === label);
              return (
                <td key={p.slug} className="py-2.5 pr-5 font-mono text-[0.9375rem]">
                  {label === "Category" ? categories[p.category] : label === "Capacity" ? <><Value value={p.capacityRange} /><span className="block font-sans text-note text-muted">{p.capacityLabel}</span></> : row ? <Value value={row.value} /> : <span className="font-sans text-muted">Not listed</span>}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
