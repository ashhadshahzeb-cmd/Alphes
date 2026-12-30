/** About page copy. All of it is sample text and is tagged as such on the page. Replace it with facts ALPHES confirms. */
export const facts = [
  { value: "2014", label: "founded" },
  { value: "180", label: "people" },
  { value: "3", label: "factories" },
  { value: "4", label: "regions served" },
] as const;

export const story = [
  { year: "2014", title: "A workshop for cooling skids", text: "Six engineers start by building pump and pipe skids for other people's plant rooms.", still: "dry-cooler-closed" },
  { year: "2017", title: "The first cooling unit", text: "The skid becomes a cabinet. Pumps, heat exchanger and controls arrive on site as one tested unit.", still: "coolant-distribution-unit-exploded" },
  { year: "2020", title: "The first modular hall", text: "A customer asks for the room as well as the cooling. The hall is built indoors and joined on site.", still: "modular-data-hall-exploded" },
  { year: "2023", title: "A test bay under one roof", text: "Every unit now runs at its design flow and temperature before it leaves the factory.", still: "rear-door-heat-exchanger-exploded" },
  { year: "2026", title: "One range, from power to outside air", text: "Halls, power modules and four cooling products share the same drawings, connections and controls.", still: "power-module-exploded" },
] as const;

export const principles = [
  { title: "Say what the number depends on", text: "Every capacity comes with its water temperature, flow and approach. A figure without its conditions is not an answer." },
  { title: "Settle the joints first", text: "Pipes, cables and foundations meet at an agreed line. We draw that line before we draw the unit." },
  { title: "Run it before it ships", text: "Faults are cheap in the factory and expensive on site. So the first start happens with us." },
] as const;

export const team = [
  { role: "Chief executive", text: "Answers for the whole site, from first call to handover.", still: "modular-data-hall-closed" },
  { role: "Head of cooling", text: "Sizes the loops and signs off every flow calculation.", still: "coolant-distribution-unit-closed" },
  { role: "Head of power", text: "Owns the power module and its connection to the grid.", still: "power-module-closed" },
  { role: "Head of production", text: "Runs the factories and the test bay.", still: "rear-door-heat-exchanger-closed" },
] as const;

export const places = [
  { region: "North America", what: "Head office and factory", does: "Design, halls and power modules" },
  { region: "Europe", what: "Factory and test bay", does: "Cooling units and full load tests" },
  { region: "Middle East", what: "Factory", does: "Dry coolers and hot climate work" },
  { region: "Asia Pacific", what: "Service base", does: "Commissioning, parts and training" },
] as const;
