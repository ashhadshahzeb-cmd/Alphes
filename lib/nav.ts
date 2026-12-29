/** The menu. Pages that do not exist are left out. */
export const menu = [
  {
    label: "Products",
    text: "Halls, power and cooling. Each can be ordered alone or as one system.",
    still: "modular-data-hall-exploded",
    links: [
      { href: "/products?category=modular-data-centers", label: "Modular Data Centers", text: "Data halls and power modules, built in sections" },
      { href: "/products?category=advanced-cooling", label: "Advanced Cooling", text: "Liquid, row, rack and outdoor cooling" },
      { href: "/products", label: "All products", text: "Filter and compare the full range" },
    ],
  },
  {
    label: "Capabilities",
    text: "What happens between your first load figure and a running site.",
    still: "coolant-distribution-unit-exploded",
    links: [
      { href: "/capabilities/design-engineering", label: "Design Engineering", text: "Loads, flows, layouts and interfaces" },
      { href: "/capabilities/testing-and-validation", label: "Testing and Validation", text: "Proof before a unit ships" },
      { href: "/capabilities/manufacturing", label: "Manufacturing", text: "Modules and cooling units, built to drawing" },
      { href: "/capabilities/co-innovation", label: "Co-Innovation", text: "New designs, developed with the customer" },
    ],
  },
] as const;
export const pages = [
  { href: "/technology", label: "Technology" },
  { href: "/about", label: "About" },
] as const;
