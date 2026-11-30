import { expect, test } from "vitest";
import { comoCsv, comoFilaDePlanilla } from "./formatos";

const base = { numero: "0001-00000001", fecha: "2026-11-15", comercio: "Kiosco", total: 1500.5, metodo_pago: null };

test("el CSV se abre bien en Excel en español: BOM, punto y coma, y comillas donde hacen falta", () => {
  const csv = comoCsv([{ ...base, comercio: 'Pizzería "La Esquina"; sucursal 2' }]);

  expect(csv.split("\r\n")).toEqual([
    "﻿Comercio;Número;Fecha;Total;Método de pago",
    '"Pizzería ""La Esquina""; sucursal 2";0001-00000001;15/11/2026;1500,5;',
  ]);
});

test("un valor que empieza con = queda como texto, no como fórmula", () => {
  const trampa = { ...base, metodo_pago: '=HYPERLINK("http://malo.com","clic")' };

  expect(comoFilaDePlanilla(trampa).split("\t")[4]).toBe(`'=HYPERLINK("http://malo.com","clic")`);
  expect(comoCsv([trampa])).toContain(`"'=HYPERLINK(""http://malo.com"",""clic"")"`);
});
