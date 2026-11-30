import type { Comprobante } from "./comprobante";

export const NO_FIGURA = "No figura";
const TITULOS = ["Comercio", "Número", "Fecha", "Total", "Método de pago"];

// JS lee "2026-11-15" como medianoche en UTC: sin timeZone "UTC", en Argentina mostraría el 14.
export const fechaCorta = (fecha: string) => new Date(fecha).toLocaleDateString("es-AR", { timeZone: "UTC" });

export const totalEnPesos = (total: number) => total.toLocaleString("es-AR", { style: "currency", currency: "ARS" });

// Una planilla ejecuta como fórmula lo que empieza con = + - @, y un comprobante tramposo podría hacer que el
// modelo devuelva "=HYPERLINK(...)". El ' adelante lo deja como texto.
function sinFormula(valor: string | null): string {
  if (valor === null) return "";
  return /^[=+\-@\t\r]/.test(valor) ? `'${valor}` : valor;
}

// Los valores como van en una planilla: el total sin "$" ni puntos de miles, con coma decimal.
function celdas(c: Comprobante): string[] {
  return [
    sinFormula(c.comercio),
    sinFormula(c.numero),
    fechaCorta(c.fecha),
    c.total.toLocaleString("es-AR", { useGrouping: false, maximumFractionDigits: 2 }),
    sinFormula(c.metodo_pago),
  ];
}

// Separados por tabulaciones: al pegar en Excel o Google Sheets, cada valor cae en su columna.
export const comoFilaDePlanilla = (c: Comprobante) =>
  celdas(c)
    .map((valor) => valor.replace(/[\t\r\n]+/g, " "))
    .join("\t");

export const comoTexto = (c: Comprobante) =>
  [
    `Comercio: ${c.comercio}`,
    `Número: ${c.numero ?? NO_FIGURA}`,
    `Fecha: ${fechaCorta(c.fecha)}`,
    `Total: ${totalEnPesos(c.total)}`,
    `Método de pago: ${c.metodo_pago ?? NO_FIGURA}`,
  ].join("\n");

export const comoJson = (c: Comprobante) => JSON.stringify(c, null, 2);

// CSV para Excel en español: separado por ; y con BOM al principio (una marca invisible que le avisa que el texto
// está en UTF-8; sin ella, "ÓPTICA" se ve como "Ã“PTICA").
export function comoCsv(lista: Comprobante[]): string {
  const filas = [TITULOS, ...lista.map(celdas)];
  return "﻿" + filas.map((fila) => fila.map(celdaCsv).join(";")).join("\r\n");
}

// Si el valor tiene ; comillas o saltos de línea, va entre comillas, y las comillas de adentro se duplican.
const celdaCsv = (valor: string) => (/[;"\r\n]/.test(valor) ? `"${valor.replaceAll('"', '""')}"` : valor);
