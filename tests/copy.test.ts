import { expect, test } from "vitest";
import pages from "../src/data/pages.json";
import { en } from "../src/i18n/en";
import { es } from "../src/i18n/es";

const all = JSON.stringify([es, en, pages]);

test("de las 17 piletas se dice solo lo confirmado: cuántas y cuándo, no de qué tipo", () => {
  for (const text of [es.home.steps.flota.text, es.fabrication.caseText]) {
    expect(text).toMatch(/noviembre de 2025/);
    expect(text).not.toMatch(/acumulación|agitación|m³/);
  }
  for (const text of [en.home.steps.flota.text, en.fabrication.caseText]) {
    expect(text).toMatch(/November 2025/);
    expect(text).not.toMatch(/accumulation|agitation|m³/i);
  }
});

test("no se nombran ferias ni viajes sin confirmar", () => {
  expect(all).not.toMatch(/Midland|Pek[ií]n|Beijing|CIPPE|China/i);
});

test("la planta propia no se fecha en 2013: la metalúrgica se compró en 2023", () => {
  expect(all).not.toMatch(/planta propia desde 2013|own plant since 2013/i);
});

/** Lo que Rolcka ofrece en su web y en su presentación. Si falta algo, un cliente no se entera de que lo hacen. */
const OFFER: [string, RegExp, RegExp][] = [
  ["piletas de acumulación", /acumulación/i, /accumulation/i],
  ["piletas de agitación", /agitación/i, /agitation/i],
  ["piletas de desfogue", /desfogue/i, /blowdown/i],
  ["piletas con zaranda", /zaranda/i, /shaker/i],
  ["piletas de ensayo", /ensayo/i, /test tanks/i],
  ["cisternas y tanques", /cisternas y tanques/i, /cisterns and storage tanks/i],
  ["estructuras y plataformas", /estructuras y plataformas/i, /structures and platforms/i],
  ["piping, con reparación", /reparación/i, /repair/i],
  ["tráilers y módulos", /módulos habitacionales/i, /living modules/i],
  ["a medida", /a medida/i, /custom/i],
];

test("Fabricación nombra todo lo que Rolcka fabrica", () => {
  for (const [what, spanish, english] of OFFER) {
    expect(JSON.stringify(es.fabrication), what).toMatch(spanish);
    expect(JSON.stringify(en.fabrication), what).toMatch(english);
  }
});

test("cada pileta dice para qué sirve, no solo cómo se llama", () => {
  for (const { kinds } of [es.fabrication.tanks, en.fabrication.tanks]) {
    expect(kinds).toHaveLength(5);
    for (const { title, text } of kinds) expect(text.length, title).toBeGreaterThan(80);
  }
});

test("la empresa se presenta como lo hace Rolcka", () => {
  expect(es.company.opening.text).toMatch(/profesionales especialistas.*desarrollo industrial, social y ambiental/);
  expect(es.services.lead).toMatch(/atención personalizada/);
  expect(es.company.mission).toMatch(/servicio integral/);
});

test("no se afirma lo que Rolcka no dice de sí misma", () => {
  expect(all).not.toMatch(/soldadores.{0,30}certificados|homologad|certified welders|approved procedures|en plazo|on schedule/i);
});
