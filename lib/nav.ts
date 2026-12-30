/** The menu. Pages that do not exist are left out. */
export const menu = [
  {
    label: "Products",
    links: [
      { href: "/products?category=modular-data-centers", label: "Modular Data Centers", text: "Data halls and power modules, built in sections", still: "modular-data-hall-closed" },
      { href: "/products?category=advanced-cooling", label: "Advanced Cooling", text: "Liquid, row, rack and outdoor cooling", still: "coolant-distribution-unit-closed" },
      { href: "/products", label: "All products", text: "Filter and compare the full range", still: "dry-cooler-closed" },
    ],
  },
  {
    label: "Capabilities",
    links: [
      { href: "/capabilities/design-engineering", label: "Design Engineering", text: "Loads, flows, layouts and interfaces", still: "coolant-distribution-unit-exploded" },
      { href: "/capabilities/testing-and-validation", label: "Testing and Validation", text: "Proof before a unit ships", still: "rear-door-heat-exchanger-exploded" },
      { href: "/capabilities/manufacturing", label: "Manufacturing", text: "Modules and cooling units, built to drawing", still: "modular-data-hall-exploded" },
      { href: "/capabilities/co-innovation", label: "Co-Innovation", text: "New designs, developed with the customer", still: "power-module-exploded" },
    ],
  },
] as const;
export const pages = [
  { href: "/technology", label: "Technology" },
  { href: "/about", label: "About" },
] as const;
