import { expect, test } from "vitest";
import { CLIENTS } from "../src/data/clients";

test("las operadoras no figuran como clientes y no hay repetidos", () => {
  const names = CLIENTS.map((c) => c.name.toUpperCase());
  for (const op of ["YPF", "PLUSPETROL", "PAMPA ENERGÍA", "TECPETROL"]) {
    expect(names).not.toContain(op);
  }
  expect(new Set(names).size).toBe(names.length);
  expect(names).toHaveLength(15);
});
