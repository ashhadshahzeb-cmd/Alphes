import type { PlantFocus } from "@/three/models/plant";

export type SystemPart = {
  id: Exclude<PlantFocus, "overview">;
  name: string;
  text: string;
  takesIn: string;
  givesOut: string;
  product: { slug: string; label: string };
};

export const systemParts: readonly SystemPart[] = [
  {
    id: "data-hall",
    name: "Data hall",
    text: "Racks stand in two rows with a contained hot aisle between them. An overhead supply line and return line connect to every rack.",
    takesIn: "Conditioned power, cold coolant",
    givesOut: "Hot coolant",
    product: { slug: "modular-data-hall", label: "See the Modular Data Hall" },
  },
  {
    id: "power",
    name: "Power",
    text: "Switchgear takes the site feed. UPS cabinets and batteries carry the load while the source changes over.",
    takesIn: "Site power feed",
    givesOut: "Conditioned power to the hall and the cooling units",
    product: { slug: "power-module", label: "See the Power Module" },
  },
  {
    id: "liquid-cooling",
    name: "Liquid cooling",
    text: "Cooling units pump coolant to the racks and pass its heat to the facility loop. A plate heat exchanger keeps the two liquids apart.",
    takesIn: "Hot coolant from the racks, cold facility water",
    givesOut: "Cold coolant to the racks, hot facility water",
    product: { slug: "coolant-distribution-unit", label: "See the Coolant Distribution Unit" },
  },
  {
    id: "heat-rejection",
    name: "Heat rejection",
    text: "Dry coolers move heat from the facility loop to outside air. The water stays in a closed circuit and returns cold.",
    takesIn: "Hot facility water, outside air",
    givesOut: "Cold facility water, warm air",
    product: { slug: "dry-cooler", label: "See the Dry Cooler" },
  },
];

/** Stations of the loop diagram, in the order the heat travels. Temperatures are samples. */
export const stations = [
  { id: "plate", name: "Cold plate", text: "A metal plate sits on the processor. Coolant runs through fine channels inside it and takes the heat from the chip.", cold: 32, hot: 42, loop: "Rack loop" },
  { id: "manifold", name: "Rack manifold", text: "Two vertical pipes in the rack. One feeds every server, the other collects the return. A server can be disconnected while the rest keep running.", cold: 32, hot: 42, loop: "Rack loop" },
  { id: "cdu", name: "Coolant distribution unit", text: "Rack coolant and facility water pass on opposite sides of thin plates. Heat crosses. The liquids do not. Pumps and filters keep the rack loop clean and moving.", cold: 28, hot: 42, loop: "Both loops" },
  { id: "facility", name: "Facility loop", text: "Larger pipes carry the heat out of the hall. Facility water may be less clean than rack coolant, which is why the two loops stay apart.", cold: 28, hot: 38, loop: "Facility loop" },
  { id: "cooler", name: "Dry cooler", text: "Fans pull outside air across coils filled with warm water. The warmer the water, the more hours a site can run without chillers.", cold: 28, hot: 38, loop: "Facility loop" },
] as const;

export const captureMethods = [
  { name: "At the row", how: "Hot aisle air passes a chilled water coil that stands between the racks.", suits: "Air-cooled servers and the heat that liquid cooling leaves behind.", limit: "Air carries little heat, so airflow sets the limit.", slug: "row-cooling-unit", product: "Row Cooling Unit" },
  { name: "At the rack", how: "Exhaust air passes a water coil in the rear door before it reaches the room.", suits: "Raising density in a hall that already exists.", limit: "The servers still depend on their own fans.", slug: "rear-door-heat-exchanger", product: "Rear Door Heat Exchanger" },
  { name: "At the chip", how: "Coolant takes heat straight from the processor through a cold plate.", suits: "Dense compute, where air cannot keep up.", limit: "Memory, drives and power supplies may still need some air.", slug: "coolant-distribution-unit", product: "Coolant Distribution Unit" },
] as const;

export const terms = [
  ["Approach temperature", "How close the rack coolant gets to the facility water. A small approach lets the site run warmer water."],
  ["Temperature rise", "The difference between supply and return. For the same heat, half the rise needs twice the flow."],
  ["Working pressure", "What the pipes, hoses and couplings must hold. The weakest part in the loop sets the limit."],
  ["Wetted materials", "Every metal and seal the coolant touches. Mixed metals can corrode, so the list is agreed before the loop is filled."],
  ["Dew point", "The temperature where moisture forms on a cold pipe. Supply coolant stays above it."],
] as const;
