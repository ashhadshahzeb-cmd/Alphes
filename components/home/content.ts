/** Stops on the hero stage, in the order power and heat move through the site. */
export const heroSteps = [
  { id: "overview", name: "Whole site", text: "Pick a number to follow power in and heat out.", href: "", link: "" },
  { id: "power", name: "Power", text: "Switchgear, UPS and batteries in one enclosure keep the load running.", href: "/products/power-module", link: "Power Module" },
  { id: "data-hall", name: "Data hall", text: "Two rack rows share a contained hot aisle. Coolant arrives overhead.", href: "/products/modular-data-hall", link: "Modular Data Hall" },
  { id: "liquid-cooling", name: "Liquid cooling", text: "Cooling units pump coolant to the racks and hand its heat to facility water.", href: "/products/coolant-distribution-unit", link: "Coolant Distribution Unit" },
  { id: "heat-rejection", name: "Heat rejection", text: "Dry coolers release the heat to outside air. The water returns cold.", href: "/products/dry-cooler", link: "Dry Cooler" },
] as const;

/** Homepage copy. The five values are samples and are tagged as such on the page. Replace them with figures ALPHES confirms. */
export const figures = [
  { value: 24, unit: "MW", label: "of capacity delivered", short: "Capacity", still: "hero-overview-wide" },
  { value: 50, unit: "modules", label: "shipped", short: "Modules", still: "modular-data-hall-closed" },
  { value: 29, unit: "MW", label: "a year of production", short: "Production", still: "power-module-closed" },
  { value: 18, unit: "sites", label: "deployed", short: "Sites", still: "dry-cooler-closed" },
  { value: 6, unit: "products", label: "in the range", short: "Products", still: "coolant-distribution-unit-closed" },
] as const;

export const strengths = [
  { title: "Performance, stated with its conditions", text: "A capacity figure means little without the water temperature, flow and approach behind it. Each product lists all of them together.", href: "/technology", link: "How liquid cooling works", still: "rear-door-heat-exchanger-exploded" },
  { title: "Engineering", text: "Hall layout, power, rack loop and facility loop are sized by one team, so the interfaces are settled on paper.", href: "/capabilities/design-engineering", link: "Design engineering", still: "modular-data-hall-exploded" },
  { title: "Faster development", text: "Problems found on a test stand cost days. The same problems found on site cost weeks.", href: "/capabilities/testing-and-validation", link: "Testing and validation", still: "coolant-distribution-unit-exploded" },
  { title: "Delivery at scale", text: "Site work and factory work run at the same time, because the hall is built in sections.", href: "/capabilities/manufacturing", link: "Manufacturing", still: "power-module-exploded" },
  { title: "What comes next", text: "Rack power keeps rising. New hall and loop designs are worked out with the teams who will run them.", href: "/capabilities/co-innovation", link: "Co-innovation", still: "row-cooling-unit-exploded" },
] as const;

export const families = [
  { category: "modular-data-centers", name: "Modular Data Centers", tagline: "Data halls and power, finished in the factory and joined on site.", button: "View modular data centers" },
  { category: "advanced-cooling", name: "Advanced Cooling", tagline: "Every step of the heat path, from the rack to outside air.", button: "View cooling systems" },
] as const;

/** Written for the demo and tagged as samples on the page. Replace with approved customer quotes. */
export const quotes = [
  { who: "Hyperscaler", role: "Head of data center engineering", text: "We approved the design once, then repeated it. Drawings, test records and interfaces were the same at every site." },
  { who: "Neocloud provider", role: "Infrastructure lead", text: "We started with one hall. The second one joined pipework that was already sized for it." },
  { who: "Data center developer", role: "Project director", text: "The interface list was settled before the foundation was poured. Every contractor knew where their work stopped." },
  { who: "Engineering partner", role: "Mechanical engineer", text: "Flow, pressure and temperature came with their test conditions, so we could check the numbers ourselves." },
] as const;

export const articles = [
  { title: "Sizing a facility loop for warm water", kind: "Tech brief", still: "dry-cooler-closed" },
  { title: "What to settle before the foundation is poured", kind: "Guide", still: "modular-data-hall-closed" },
  { title: "How to read a cooling unit datasheet", kind: "Guide", still: "coolant-distribution-unit-closed" },
] as const;

export const buyers = [
  {
    name: "Hyperscalers",
    asker: "Hyperscaler engineer",
    intent: "Repeat one design across many sites.",
    rows: [
      ["Can one design be repeated across regions?", "A reference design with documented options for voltage, climate and local code."],
      ["How does it report into our monitoring?", "Point lists and interface documents for controls and telemetry."],
      ["How is performance proven before shipping?", "Factory test procedures and signed test records for each unit."],
    ],
  },
  {
    name: "Neocloud providers",
    asker: "Neocloud engineer",
    intent: "Get dense racks running soon, then grow.",
    rows: [
      ["How soon can racks go live?", "A dated program from order to handover, with long lead items listed."],
      ["Will it take our next hardware generation?", "Density and supply temperature limits for every rack position."],
      ["Can we start small?", "A phased layout that adds halls, power and heat rejection in steps."],
    ],
  },
  {
    name: "Data center developers",
    asker: "Developer's engineer",
    intent: "Know what the site must supply.",
    rows: [
      ["What does the site need to provide?", "Foundation, utility and clearance drawings."],
      ["How much power and water will it use?", "Load and water estimates for your climate, with every assumption shown."],
      ["Who is responsible at each interface?", "A scope split across civil, electrical, mechanical and controls work."],
    ],
  },
] as const;
