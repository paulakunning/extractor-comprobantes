"use client";

import { useSyncExternalStore } from "react";
import type { Comprobante } from "./comprobante";
import { comoCsv, fechaCorta, totalEnPesos } from "./formatos";

type Guardado = Comprobante & { id: string; incluir: boolean };

const CLAVE = "extractor-comprobantes:guardados";
const avisos = new Set<() => void>();

function suscribir(aviso: () => void) {
  avisos.add(aviso);
  window.addEventListener("storage", aviso); // por si se cambian desde otra pestaña
  return () => {
    avisos.delete(aviso);
    window.removeEventListener("storage", aviso);
  };
}

function leer(texto: string | null): Guardado[] {
  try {
    const datos = JSON.parse(texto ?? "[]");
    return Array.isArray(datos) ? datos : [];
  } catch {
    return []; // si lo guardado quedó roto (por ejemplo, editado a mano), se arranca de cero
  }
}

// Lee lo último guardado, le aplica el cambio, lo guarda y avisa a los componentes para que se vuelvan a dibujar.
function cambiar(cambio: (items: Guardado[]) => Guardado[]) {
  localStorage.setItem(CLAVE, JSON.stringify(cambio(leer(localStorage.getItem(CLAVE)))));
  avisos.forEach((aviso) => aviso());
}

export function guardar(comprobante: Comprobante) {
  cambiar((items) => [{ ...comprobante, id: crypto.randomUUID(), incluir: true }, ...items]);
}

export function Guardados() {
  // localStorage vive fuera de React: useSyncExternalStore lo lee y vuelve a dibujar cuando cambia.
  // En el servidor no existe, así que ahí arranca vacío (el tercer argumento).
  const texto = useSyncExternalStore(suscribir, () => localStorage.getItem(CLAVE), () => null);
  const items = leer(texto);
  const elegidos = items.filter((item) => item.incluir);

  if (items.length === 0) return null;

  function descargar() {
    if (elegidos.length === 0) return; // el botón usa aria-disabled, así que sigue recibiendo clics
    const url = URL.createObjectURL(new Blob([comoCsv(elegidos)], { type: "text/csv;charset=utf-8" }));
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "comprobantes.csv";
    enlace.click();
    URL.revokeObjectURL(url);
  }

  // Antes de que desaparezca el botón que tiene el foco, el foco pasa al botón de borrar de al lado; si no queda
  // ninguno, al selector de archivo. Así quien usa teclado o lector de pantalla no queda en la nada.
  function borrar(id: string, boton: HTMLButtonElement) {
    const botones = [...boton.closest("ul")!.querySelectorAll("button")];
    const indice = botones.indexOf(boton);
    (botones[indice + 1] ?? botones[indice - 1] ?? document.getElementById("archivo"))?.focus();
    cambiar((todos) => todos.filter((otro) => otro.id !== id));
  }

  function borrarTodos() {
    // confirm es nativo: accesible con teclado y lector de pantalla, sin armar un modal propio.
    if (!window.confirm(`¿Borrar los ${items.length} comprobantes guardados?`)) return;
    document.getElementById("archivo")?.focus();
    cambiar(() => []);
  }

  return (
    <section aria-labelledby="titulo-guardados" className="space-y-4 border-t border-white/10 pt-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="titulo-guardados" className="font-semibold tracking-wide text-on-surface">
          Comprobantes guardados
        </h2>
        <p className="text-xs text-on-surface-variant">Se guardan solo en este navegador</p>
      </div>

      <ul className="divide-y divide-white/5 overflow-hidden rounded-xl border border-white/10 bg-surface-container/40">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 px-4 py-3">
            <input
              id={`incluir-${item.id}`}
              type="checkbox"
              checked={item.incluir}
              onChange={() =>
                cambiar((todos) => todos.map((otro) => (otro.id === item.id ? { ...otro, incluir: !otro.incluir } : otro)))
              }
              className="h-4 w-4 shrink-0 cursor-pointer accent-primary"
            />
            <label
              htmlFor={`incluir-${item.id}`}
              className="flex min-w-0 flex-1 cursor-pointer flex-col"
            >
              <span className="truncate font-medium text-on-surface">{item.comercio}</span>
              <span className="font-mono text-sm text-on-surface-variant">
                {fechaCorta(item.fecha)} <span aria-hidden>·</span> {totalEnPesos(item.total)}
              </span>
            </label>
            <button
              type="button"
              aria-label={`Borrar ${item.comercio}`}
              onClick={(evento) => borrar(item.id, evento.currentTarget)}
              className="shrink-0 cursor-pointer rounded-lg p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container-highest hover:text-error"
            >
              <svg aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={descargar}
          aria-disabled={elegidos.length === 0}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-primary/30 bg-surface-container-highest/60 px-6 py-3 font-semibold text-primary transition-all hover:border-primary/60 hover:bg-surface-container-highest aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        >
          <svg aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
          </svg>
          Descargar CSV ({elegidos.length})
        </button>
        <button
          type="button"
          onClick={borrarTodos}
          className="cursor-pointer rounded-xl px-4 py-3 text-sm font-medium text-on-surface-variant transition-colors hover:bg-error-container/20 hover:text-error"
        >
          Borrar todos
        </button>
      </div>
    </section>
  );
}
