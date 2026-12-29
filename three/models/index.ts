import type { ModelDef } from "../model.types";
import { coolantDistributionUnit } from "./coolant-distribution-unit";
import { dryCooler } from "./dry-cooler";
import { modularDataHall } from "./modular-data-hall";
import { powerModule } from "./power-module";
import { rearDoorHeatExchanger } from "./rear-door-heat-exchanger";
import { rowCoolingUnit } from "./row-cooling-unit";

/** Keyed by product slug. */
export const models: Readonly<Record<string, ModelDef>> = {
  "modular-data-hall": modularDataHall,
  "power-module": powerModule,
  "coolant-distribution-unit": coolantDistributionUnit,
  "row-cooling-unit": rowCoolingUnit,
  "rear-door-heat-exchanger": rearDoorHeatExchanger,
  "dry-cooler": dryCooler,
};
