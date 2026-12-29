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
