"use client";

import { useState } from "react";
import type { Comprobante } from "./comprobante";
import { comoFilaDePlanilla, comoJson, comoTexto } from "./formatos";

const FORMATOS = [
  { nombre: "Planilla", convertir: comoFilaDePlanilla },
  { nombre: "Texto", convertir: comoTexto },
  { nombre: "JSON", convertir: comoJson },
];

export function Copiar({ comprobante }: { comprobante: Comprobante }) {
  const [formato, setFormato] = useState(FORMATOS[0]);
  const [aviso, setAviso] = useState("");

  async function copiar() {
    try {
      await navigator.clipboard.writeText(formato.convertir(comprobante));
      setAviso("Copiado");
    } catch {
      setAviso("No se pudo copiar");
    }
    setTimeout(() => setAviso(""), 2000);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Radios nativos con el círculo oculto: el teclado ya funciona (Tab entra, las flechas cambian de opción). */}
      <fieldset className="flex gap-1 rounded-xl border border-white/10 bg-surface-container/40 p-1">
        <legend className="sr-only">Formato para copiar</legend>
        {FORMATOS.map((opcion) => (
          <label
            key={opcion.nombre}
            className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium text-on-surface-variant transition-colors hover:text-on-surface has-checked:bg-primary has-checked:text-on-primary-container has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
          >
            <input
              type="radio"
              name="formato-copia"
              className="sr-only"
              checked={formato === opcion}
              onChange={() => setFormato(opcion)}
            />
            {opcion.nombre}
          </label>
        ))}
      </fieldset>

      <button
        type="button"
        onClick={copiar}
        className="inline-flex items-center gap-2 rounded-xl border border-primary/30 bg-surface-container-highest/60 px-4 py-2 text-sm font-semibold text-primary transition-all hover:border-primary/60 hover:bg-surface-container-highest"
      >
        <svg aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
        Copiar
      </button>

      <span aria-live="polite" className="text-sm text-on-surface-variant">
        {aviso}
      </span>
    </div>
  );
}
