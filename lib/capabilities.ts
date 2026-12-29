export type Capability = {
  slug: string;
  name: string;
  tagline: string;
  statement: string;
  still: string;
  highlights: readonly string[];
  tableTitle: string;
  columns: readonly [string, string, string];
  rows: readonly (readonly [string, string, string])[];
  /** Facts only ALPHES can supply. */
  open: readonly string[];
};

/** Draft copy. It describes how the work is usually done and makes no claim about ALPHES facilities or results. */
export const capabilities: readonly Capability[] = [
  {
    slug: "design-engineering",
    name: "Design Engineering",
    tagline: "From a load figure and a site plan to drawings a contractor can price.",
    statement: "Every decision in the hall changes the cooling, and every decision in the loop changes the hall. One team should hold both.",
    still: "coolant-distribution-unit-exploded",
    highlights: ["Thermal and hydraulic models of the full heat path", "Standard sections and units, adapted before anything new is drawn", "Material lists checked for every part the coolant touches", "One interface list for civil, electrical, mechanical and controls"],
    tableTitle: "The design sequence",
    columns: ["Stage", "What is decided", "What you receive"],
    rows: [
      ["Define load and site", "IT load, rack density, climate, utilities and target date", "Design basis"],
      ["Set the loops", "Supply temperature, flow, approach and redundancy", "Flow diagram and heat balance"],
      ["Lay out the hall", "Rack rows, service space, pipe routes and power paths", "General arrangement drawings"],
      ["Model and check", "Pressure drop, airflow, structure and failure cases", "Calculation reports"],
      ["Release to build", "Parts, tolerances and test limits", "Build drawings and equipment list"],
    ],
    open: ["Engineering team and disciplines", "Design software and standards", "Design lead time"],
  },
  {
    slug: "testing-and-validation",
    name: "Testing and Validation",
    tagline: "Leaks, noise and control faults are found before the unit leaves the factory.",
    statement: "A test only helps if you know what it proves. Each one below states what is checked and what record stays with the unit.",
    still: "rear-door-heat-exchanger-exploded",
    highlights: ["Prototype tests that settle a design question early", "Heat load tests at the flow and temperature you will run", "Failure tests: lost pump, lost power feed, lost sensor", "Records linked to the serial number of each unit"],
    tableTitle: "What is tested, and why",
    columns: ["Test", "What it shows", "Record"],
    rows: [
      ["Pressure and leak", "Every joint holds above working pressure", "Pressure log"],
      ["Thermal performance", "The unit moves the stated heat at the stated approach", "Performance curve"],
      ["Flow and pump changeover", "Flow recovers when one pump stops", "Flow and pressure trace"],
      ["Controls and alarms", "Every sensor, alarm and point reaches the site system", "Signed point list"],
      ["Cleanliness", "The loop is flushed to the agreed particle limit", "Coolant sample report"],
      ["Witness test", "Your engineers see the agreed tests run", "Signed acceptance form"],
    ],
    open: ["Test stand capacity", "Test locations", "Certification marks held"],
  },
  {
    slug: "manufacturing",
    name: "Manufacturing",
    tagline: "The hall is assembled indoors while the site is still being prepared.",
    statement: "Factory work and site work happen side by side. The more that is finished indoors, the shorter and calmer the work on site.",
    still: "modular-data-hall-exploded",
    highlights: ["Halls built in sections that travel by road", "Pipework welded, flushed and tested before it is closed in", "The same work steps for the first unit and the last", "Parts checked on arrival, not on the line"],
    tableTitle: "Quality checks along the line",
    columns: ["Point", "What is checked", "What stops the line"],
    rows: [
      ["Goods in", "Dimensions, material certificates and cleanliness", "A part without a traceable certificate"],
      ["Frame and structure", "Squareness, welds and lifting points", "A frame outside tolerance"],
      ["Pipework", "Weld inspection and pressure hold", "Any drop in pressure"],
      ["Electrical and controls", "Torque, insulation and wiring", "A failed insulation test"],
      ["Final inspection", "Full function test and packing for transport", "Any open item on the list"],
    ],
    open: ["Factory locations", "Production capacity a year", "Quality system certificates", "Delivery lead time"],
  },
  {
    slug: "co-innovation",
    name: "Co-Innovation",
    tagline: "For loads that no standard product covers yet.",
    statement: "New hardware often arrives before the cooling for it exists. Working from early data lets both be ready together.",
    still: "power-module-exploded",
    highlights: ["Shared load and temperature data, under agreement", "Engineers from both sides in the same reviews", "A prototype before a commitment to volume", "Clear terms for who owns what is developed"],
    tableTitle: "How a joint project runs",
    columns: ["Step", "Who does what", "Decision at the end"],
    rows: [
      ["Frame the problem", "You share loads, limits and dates. ALPHES returns the open questions", "Is it worth a study?"],
      ["Study", "ALPHES models two or three concepts. Your team ranks them", "Which concept goes ahead?"],
      ["Prototype", "ALPHES builds. Both teams agree the test plan", "Does it meet the limits?"],
      ["Pilot", "One installation runs a real load, with shared data", "Is it ready for volume?"],
      ["Volume", "The design is frozen and moves to manufacturing", "What changes in the next version?"],
    ],
    open: ["Current development partners", "Example project", "Standard terms for shared designs"],
  },
];
