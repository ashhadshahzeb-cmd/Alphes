import { Color, MeshStandardMaterial } from "three";

export type MaterialKey =
  | "paint" | "graphite" | "dark" | "steel" | "galvanized" | "fin" | "concrete" | "screen" | "light" | "supply" | "return";

const finish: Record<Exclude<MaterialKey, "supply" | "return">, ConstructorParameters<typeof MeshStandardMaterial>[0]> = {
  paint: { color: "#e3e6f0", roughness: 0.5, metalness: 0.05 },
  graphite: { color: "#4b5170", roughness: 0.46, metalness: 0.2 },
  dark: { color: "#1d2136", roughness: 0.55, metalness: 0.2 },
  steel: { color: "#c6cbdb", roughness: 0.28, metalness: 0.92 },
  galvanized: { color: "#8d93a6", roughness: 0.46, metalness: 0.7 },
  fin: { color: "#a7adbd", roughness: 0.42, metalness: 0.75 },
  concrete: { color: "#27335f", roughness: 0.94, metalness: 0 },
  screen: { color: "#0a0d26", emissive: "#d9e4e6", emissiveIntensity: 0.55, roughness: 0.2 },
  light: { color: "#ffffff", emissive: "#f3f7f8", emissiveIntensity: 1.4 },
};

/** Thermal colors match --color-supply and --color-return in styles/tokens.css. */
const thermal = { supply: "#0c98d6", return: "#f0562c" } as const;

export type FlowUniforms = { uTime: { value: number }; uFlow: { value: number }; uPulse: { value: number } };
export type MaterialSet = Record<MaterialKey, MeshStandardMaterial> & { readonly flow: FlowUniforms };

/** One set per scene. The flow uniforms are shared by every pipe in that scene. */
export function createMaterials(pulsesPerMeter: number): MaterialSet {
  const flow: FlowUniforms = { uTime: { value: 0 }, uFlow: { value: 0 }, uPulse: { value: pulsesPerMeter } };
  const pipe = (color: string) => {
    const m = new MeshStandardMaterial({ color: new Color(color), roughness: 0.36, metalness: 0.15 });
    m.defines = { ...m.defines, USE_UV: "" };
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, flow);
      shader.fragmentShader = `uniform float uTime;\nuniform float uFlow;\nuniform float uPulse;\n${shader.fragmentShader}`.replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float along = fract(vUv.x * uPulse - uTime * 0.7);
        float pulse = smoothstep(0.0, 0.7, along) * smoothstep(1.0, 0.82, along);
        totalEmissiveRadiance += diffuseColor.rgb * (0.12 + pulse * 1.1) * uFlow;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.7 + 0.12, pulse * uFlow * 0.55);`,
      );
    };
    return m;
  };
  const solid = (key: keyof typeof finish) => new MeshStandardMaterial(finish[key]);
  return {
    paint: solid("paint"), graphite: solid("graphite"), dark: solid("dark"), steel: solid("steel"),
    galvanized: solid("galvanized"), fin: solid("fin"), concrete: solid("concrete"), screen: solid("screen"), light: solid("light"),
    supply: pipe(thermal.supply), return: pipe(thermal.return), flow,
  };
}
