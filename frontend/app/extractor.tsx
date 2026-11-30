"use client";

import { useState } from "react";
import { ResultadoComprobante, type Comprobante } from "./comprobante";
import { guardar, Guardados } from "./guardados";

// shortcut: sin variable de entorno apunta al backend local; al desplegar se define NEXT_PUBLIC_API_URL.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export function Extractor() {
  const [archivo, setArchivo] = useState<File | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [comprobante, setComprobante] = useState<Comprobante | null>(null);

  async function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    // El botón usa aria-disabled (no disabled) para no perder el foco, así que sigue recibiendo clics: esto los frena.
    if (cargando) return;

    // Arma el cuerpo con el <input name="archivo">: es el "archivo" que espera UploadFile en FastAPI.
    const formulario = new FormData(evento.currentTarget);
    setCargando(true);
    setError(null);
    setComprobante(null);

    try {
      const respuesta = await fetch(`${API_URL}/extraer`, { method: "POST", body: formulario });
      const datos = await respuesta.json();
      if (!respuesta.ok) {
        setError(typeof datos.detail === "string" ? datos.detail : "No se pudo leer el comprobante.");
        return;
      }
      setComprobante(datos);
      guardar(datos);
    } catch {
      setError("No se pudo procesar el comprobante. Probá de nuevo en un rato.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={enviar} className="space-y-6">
        <div className="space-y-2.5">
          <label htmlFor="archivo" className="block text-sm font-semibold tracking-wide text-on-surface uppercase">
            Comprobante (PDF, JPG o PNG, hasta 5 MB)
          </label>

          {/* has-focus-visible: el input es invisible, así que el anillo de foco se dibuja en la zona que lo contiene. */}
          <div className="group relative flex items-center justify-center rounded-xl border border-dashed border-outline-variant bg-surface-container/40 p-6 inset-shadow-sm backdrop-blur-md transition-all duration-200 hover:border-primary/80 hover:bg-surface-container-high/60 has-focus-visible:border-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary">
            {/* El input transparente tapa toda la zona: un clic abre el selector y soltar un archivo encima lo carga, sin JS extra. */}
            <input
              id="archivo"
              name="archivo"
              type="file"
              accept="application/pdf,image/jpeg,image/png"
              required
              onChange={(evento) => setArchivo(evento.target.files?.[0] ?? null)}
              className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
            />
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-surface-container-highest/80 text-primary shadow-[0_0_15px_rgba(123,209,250,0.15)] transition-all group-hover:border-primary/50 group-hover:shadow-[0_0_20px_rgba(123,209,250,0.3)]">
                <svg aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12-3-3m0 0-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                  />
                </svg>
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-on-surface">
                  <span className="font-semibold text-primary underline decoration-primary/40 group-hover:decoration-primary">
                    Hacé clic para seleccionar
                  </span>{" "}
                  o arrastrá acá
                </p>
                <p className="mt-0.5 text-xs text-on-surface-variant">Formatos admitidos: PDF, JPG o PNG (máx. 5 MB)</p>
              </div>
            </div>
          </div>

          {archivo && (
            <p className="flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-surface-container/70 px-3.5 py-2.5 text-sm inset-shadow-sm">
              <span className="flex min-w-0 items-center gap-2">
                <svg aria-hidden className="h-4 w-4 shrink-0 text-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  />
                </svg>
                <span className="text-xs font-semibold tracking-wider text-primary uppercase">Archivo:</span>
                <span className="truncate font-mono text-xs font-medium text-on-surface">{archivo.name}</span>
              </span>
              <span className="ml-2 shrink-0 font-mono text-xs text-on-surface-variant">
                {Math.ceil(archivo.size / 1024).toLocaleString("es-AR")} KB
              </span>
            </p>
          )}
        </div>

        <button
          type="submit"
          aria-disabled={cargando}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-linear-to-r from-primary to-primary-dim px-6 py-3.5 text-base font-semibold text-on-primary-container shadow-[0_0_24px_rgba(123,209,250,0.35)] transition-all duration-150 hover:from-primary-dim hover:to-primary hover:shadow-[0_0_32px_rgba(123,209,250,0.5)] active:scale-[0.99] aria-disabled:cursor-wait aria-disabled:opacity-50 aria-disabled:shadow-none"
        >
          {cargando ? "Leyendo…" : "Extraer datos"}
          {cargando && <Spinner className="h-5 w-5" />}
        </button>
      </form>

      {/* aria-live: el lector de pantalla anuncia lo que aparezca acá sin que la persona tenga que ir a buscarlo. */}
      <section aria-live="polite" className="space-y-4">
        {cargando && (
          <p className="flex items-center justify-center gap-2.5 rounded-xl border border-primary/20 bg-secondary-container/40 p-3.5 text-sm font-medium text-secondary backdrop-blur-md">
            <Spinner className="h-4 w-4 text-primary" />
            Leyendo el comprobante, puede tardar unos segundos…
          </p>
        )}
        {error && (
          <p className="flex items-center gap-2.5 rounded-xl border border-error/30 bg-error-container/30 p-3.5 text-sm font-medium text-on-error-container backdrop-blur-md">
            <svg aria-hidden className="h-5 w-5 shrink-0 text-error" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
              />
            </svg>
            {error}
          </p>
        )}
        {comprobante && <ResultadoComprobante comprobante={comprobante} />}
      </section>

      {/* Fuera de la región aria-live: si no, cada cambio en la lista se leería entera. */}
      <Guardados />
    </div>
  );
}

function Spinner({ className }: { className: string }) {
  return (
    <svg aria-hidden className={`shrink-0 motion-safe:animate-spin ${className}`} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
