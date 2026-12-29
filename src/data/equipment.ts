import type { TipoEquipo } from "../lib/wizardWhatsapp";
import type { EquipmentKind } from "../scene/equipmentModels";

type Text = { es: string; en: string };

export type Category = "piletas" | "bombas" | "cisternas" | "tanques" | "tableros";

export type Equipment = {
  id: string;
  category: Category;
  /** Qué dibujo lleva: /equipment/<kind>-line.webp y -solid.webp */
  kind: EquipmentKind;
  /** Tamaño del dibujo frente al más grande de su tipo, de 0 a 1. */
  scale?: number;
  name: Text;
  capacity?: Text;
  specs: { label: Text; value: Text }[];
  /** Si el pedido en línea lo contempla, con qué tipo arranca. */
  tipo?: TipoEquipo;
};

export const CATEGORIES: Category[] = ["piletas", "bombas", "cisternas", "tanques", "tableros"];

const same = (text: string): Text => ({ es: text, en: text });
const t = (es: string, en: string): Text => ({ es, en });

const FLUIDS = { label: t("Fluidos", "Fluids"), value: t("Agua o lodo", "Water or mud") };
const SKIDS = { label: t("Soporte", "Base"), value: t("Sobre patines", "Skid mounted") };
const LEAK_TEST = { label: t("Certificación", "Certification"), value: t("Estanqueidad", "Leak tightness") };
const TRANSFER = { label: t("Aplicación", "Use"), value: t("Transferencia de líquidos", "Liquid transfer") };
const FUEL = { label: t("Fluido", "Fluid"), value: t("Gasoil", "Diesel") };
const model = (value: string) => ({ label: t("Modelo", "Model"), value: same(value) });

const storageTank = (volume: string, scale: number): Equipment => ({
  id: `pileta-acumulacion-${volume}`,
  category: "piletas",
  kind: "pileta-acumulacion",
  scale,
  name: t("Pileta de acumulación", "Accumulation tank"),
  capacity: same(`${volume} m³`),
  specs: [FLUIDS, SKIDS, LEAK_TEST],
  tipo: "piletas",
});

const pump = (size: string, power: string, modelName: string, scale: number): Equipment => ({
  id: `bomba-${size}`,
  category: "bombas",
  kind: "bomba",
  scale,
  name: t(`Bomba de agua ${size}`, `Water pump ${size}`),
  capacity: same(`${power} HP`),
  specs: [model(modelName), TRANSFER],
  tipo: "bombas",
});

const fuelCistern = (volume: string, scale: number): Equipment => ({
  id: `cisterna-gasoil-${volume}`,
  category: "cisternas",
  kind: "cisterna-gasoil",
  scale,
  name: t("Cisterna de gasoil", "Fuel cistern"),
  capacity: same(`${volume} m³`),
  specs: [FUEL],
  tipo: "cisternas",
});

const waterTank = (length: string, scale: number): Equipment => ({
  id: `tanque-3x${length}`,
  category: "tanques",
  kind: "tanque",
  scale,
  name: t("Tanque de agua", "Water tank"),
  capacity: same(`3 × ${length} m`),
  specs: [{ label: t("Fluido", "Fluid"), value: t("Agua", "Water") }],
});

export const EQUIPMENT: Equipment[] = [
  {
    id: "pileta-agitacion-70",
    category: "piletas",
    kind: "pileta-agitacion",
    name: t("Pileta de agitación de lodo", "Mud agitation tank"),
    capacity: same("70 m³"),
    specs: [
      { label: t("Agitación", "Agitation"), value: t("Tres motorreductores de 10 HP", "Three 10 HP gearmotors") },
      { label: t("Tecnología", "Technology"), value: same("SIPCO Houston") },
      SKIDS,
    ],
    tipo: "piletas",
  },
  storageTank("70", 0.93),
  storageTank("80", 1),
  pump("8×6", "100", "8x6x14", 1),
  pump("4×3", "25", "4x3x13", 0.76),
  fuelCistern("20", 1),
  fuelCistern("10", 0.84),
  fuelCistern("5", 0.7),
  {
    id: "cisterna-agua",
    category: "cisternas",
    kind: "cisterna-agua",
    scale: 0.8,
    name: t("Cisterna de agua", "Water cistern"),
    capacity: t("3.500 litros", "3,500 litres"),
    specs: [{ label: t("Fluido", "Fluid"), value: t("Agua", "Water") }],
    tipo: "cisternas",
  },
  waterTank("9", 0.84),
  waterTank("12", 1),
  {
    id: "tablero-antiexplosivo",
    category: "tableros",
    kind: "tablero",
    name: t("Tablero eléctrico antiexplosivo", "Explosion-proof electrical panel"),
    specs: [{ label: t("Aplicación", "Use"), value: t("Zonas de riesgo en petróleo y gas", "Hazardous oil and gas areas") }],
  },
];
