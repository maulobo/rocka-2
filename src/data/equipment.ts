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
  /** Qué es y para qué sirve. */
  text: Text;
  specs: { label: Text; value: Text }[];
  /** Si el pedido en línea lo contempla, con qué tipo arranca. */
  tipo?: TipoEquipo;
};

export const CATEGORIES: Category[] = ["piletas", "bombas", "cisternas", "tanques", "tableros"];

const same = (text: string): Text => ({ es: text, en: text });
const t = (es: string, en: string): Text => ({ es, en });

const LENGTH = { label: t("Largo", "Length"), value: t("10,50 m", "10.50 m") };
const BUILD = { label: t("Construcción", "Build"), value: t("Chapa de 1/4″ sobre patines", "1/4″ plate on skids") };
const ACCESS = { label: t("Acceso", "Access"), value: t("Escalera a 45° y barandas perimetrales", "45° stairs and perimeter handrails") };
const LEAK_TEST = { label: t("Certificado", "Certificate"), value: t("Estanqueidad", "Leak tightness") };
const FUEL_KIT = { label: t("Equipamiento", "Equipment"), value: t("Bomba surtidora de 1/2 HP, caudalímetro y filtro", "1/2 HP dispensing pump, flow meter and filter") };
const FUEL_SAFETY = { label: t("Seguridad", "Safety"), value: t("Batea de contención y tablero antiexplosivo", "Containment bund and explosion-proof panel") };
const model = (value: string) => ({ label: t("Modelo", "Model"), value: same(value) });
const ports = (suction: number, discharge: number) => ({
  label: t("Succión y descarga", "Suction and discharge"),
  value: t(`${suction} y ${discharge} pulgadas`, `${suction} and ${discharge} inches`),
});

const storageTank = (volume: string, scale: number): Equipment => ({
  id: `pileta-acumulacion-${volume}`,
  category: "piletas",
  kind: "pileta-acumulacion",
  scale,
  name: t("Pileta de acumulación", "Accumulation tank"),
  capacity: same(`${volume} m³`),
  text: t(
    "Almacena el agua y el lodo que se usan en la perforación y terminación de pozos.",
    "Stores the water and mud used while wells are drilled and completed.",
  ),
  specs: [LENGTH, BUILD, ACCESS, LEAK_TEST],
  tipo: "piletas",
});

const pump = (size: string, power: string, modelName: string, scale: number, text: Text, specs: Equipment["specs"]): Equipment => ({
  id: `bomba-${size}`,
  category: "bombas",
  kind: "bomba",
  scale,
  name: t(`Bomba centrífuga ${size}`, `Centrifugal pump ${size}`),
  capacity: same(`${power} HP`),
  text,
  specs: [model(modelName), ...specs],
  tipo: "bombas",
});

const fuelCistern = (volume: string, scale: number): Equipment => ({
  id: `cisterna-gasoil-${volume}`,
  category: "cisternas",
  kind: "cisterna-gasoil",
  scale,
  name: t("Cisterna de gasoil", "Fuel cistern"),
  capacity: same(`${volume} m³`),
  text: t(
    "Almacena combustible y lo despacha en el lugar de trabajo, con todo lo necesario para hacerlo de forma segura.",
    "Stores fuel and dispenses it at the work site, with everything needed to do it safely.",
  ),
  specs: [FUEL_KIT, FUEL_SAFETY],
  tipo: "cisternas",
});

const waterTank = (length: string, scale: number): Equipment => ({
  id: `tanque-3x${length}`,
  category: "tanques",
  kind: "tanque",
  scale,
  name: t("Tanque de agua", "Water tank"),
  capacity: same(`3 × ${length} m`),
  text: t(
    "Almacena agua no potable para abastecer la operación en el yacimiento.",
    "Stores non-potable water to supply the operation in the field.",
  ),
  specs: [
    { label: t("Conexiones", "Connections"), value: t("Con manifold", "With manifold") },
    { label: t("Seguridad", "Safety"), value: t("Batea de contención", "Containment bund") },
  ],
});

export const EQUIPMENT: Equipment[] = [
  {
    id: "pileta-agitacion-70",
    category: "piletas",
    kind: "pileta-agitacion",
    name: t("Pileta de agitación de lodo", "Mud agitation tank"),
    capacity: same("70 m³"),
    text: t(
      "Mezcla el lodo para mantener las partículas sólidas en suspensión, así queda homogéneo y es más fácil de procesar.",
      "Mixes the mud to keep solid particles in suspension, so it stays homogeneous and is easier to process.",
    ),
    specs: [
      { label: t("Agitación", "Agitation"), value: t("Tres motorreductores de 10 HP, SIPCO Houston", "Three 10 HP gearmotors, SIPCO Houston") },
      { label: t("Instalación eléctrica", "Electrical system"), value: t("Antiexplosiva", "Explosion-proof") },
      ACCESS,
      LEAK_TEST,
    ],
    tipo: "piletas",
  },
  storageTank("70", 0.93),
  storageTank("80", 1),
  pump(
    "8×6",
    "100",
    "8x6x14",
    1,
    t(
      "Transfiere grandes volúmenes de agua, lodo o fluidos corrosivos, para las aplicaciones más exigentes.",
      "Transfers large volumes of water, mud or corrosive fluids, for the most demanding applications.",
    ),
    [ports(8, 6), { label: t("Arranque", "Starter"), value: t("Suave", "Soft") }],
  ),
  pump(
    "4×3",
    "25",
    "4x3x13",
    0.76,
    t(
      "Transfiere agua, lodo o fluidos corrosivos de forma eficiente, en operaciones de menor volumen.",
      "Transfers water, mud or corrosive fluids efficiently, in lower-volume operations.",
    ),
    [ports(4, 3)],
  ),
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
    text: t(
      "Almacena agua no potable y la entrega donde hace falta, con su propia bomba surtidora.",
      "Stores non-potable water and delivers it where it is needed, with its own dispensing pump.",
    ),
    specs: [{ label: t("Equipamiento", "Equipment"), value: t("Bomba surtidora de 1/2 HP", "1/2 HP dispensing pump") }],
    tipo: "cisternas",
  },
  waterTank("9", 0.84),
  waterTank("12", 1),
  {
    id: "tablero-antiexplosivo",
    category: "tableros",
    kind: "tablero",
    name: t("Tablero eléctrico antiexplosivo", "Explosion-proof electrical panel"),
    text: t(
      "Alimenta y comanda los equipos en zonas donde puede haber gases inflamables.",
      "Powers and controls the equipment in areas where flammable gases may be present.",
    ),
    specs: [{ label: t("Aplicación", "Use"), value: t("Zonas de riesgo en petróleo y gas", "Hazardous oil and gas areas") }],
  },
];
