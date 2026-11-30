// La misma forma que el modelo Comprobante de Pydantic en el backend.
export type Comprobante = {
  numero: string | null;
  fecha: string; // FastAPI manda la fecha como texto: "2026-11-15"
  comercio: string;
  total: number;
  metodo_pago: string | null;
};

export function ResultadoComprobante({ comprobante }: { comprobante: Comprobante }) {
  // JS lee "2026-11-15" como medianoche en UTC: sin timeZone "UTC", en Argentina mostraría el 14.
  const fecha = new Date(comprobante.fecha).toLocaleDateString("es-AR", { timeZone: "UTC" });
  const total = comprobante.total.toLocaleString("es-AR", { style: "currency", currency: "ARS" });

  return (
    <section aria-labelledby="titulo-resultado" className="space-y-4 border-t border-white/10 pt-4">
      <div className="flex items-center justify-between">
        <h2 id="titulo-resultado" className="font-semibold tracking-wide text-on-surface">
          Datos extraídos
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.15)]">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Procesado
        </span>
      </div>

      <dl className="divide-y divide-white/5 overflow-hidden rounded-xl border border-white/10 bg-surface-container/40 shadow-lg backdrop-blur-md">
        <Fila nombre="Comercio" valor={comprobante.comercio} className="font-semibold" />
        <Fila nombre="Número" valor={comprobante.numero} className="font-mono" />
        <Fila nombre="Fecha" valor={fecha} />
        <div className="flex items-center justify-between gap-4 border-y border-primary/15 bg-primary/10 px-4 py-3.5 sm:px-5">
          <dt className="font-semibold text-primary">Total</dt>
          <dd className="text-right font-mono text-lg font-bold tracking-tight text-primary drop-shadow-[0_0_10px_rgba(123,209,250,0.5)]">
            {total}
          </dd>
        </div>
        <Fila nombre="Método de pago" valor={comprobante.metodo_pago} />
      </dl>
    </section>
  );
}

function Fila({ nombre, valor, className = "" }: { nombre: string; valor: string | null; className?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5">
      <dt className="text-on-surface-variant">{nombre}</dt>
      {/* Con {} React escapa el texto: si el modelo devuelve "<img ...>", se ve como letras, no se ejecuta. */}
      {valor === null ? (
        <dd className="text-right text-on-surface-variant italic">No figura</dd>
      ) : (
        <dd className={`text-right font-medium text-on-surface ${className}`}>{valor}</dd>
      )}
    </div>
  );
}
