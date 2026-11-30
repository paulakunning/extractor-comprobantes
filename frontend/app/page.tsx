import { Extractor } from "./extractor";

export default function Home() {
  return (
    <div className="px-4 py-12 sm:px-6">
      <main className="relative mx-auto w-full max-w-[560px] space-y-7 overflow-hidden rounded-2xl border border-white/10 bg-surface-container-low/60 p-7 shadow-[0_16px_40px_rgba(0,0,0,0.6),0_0_40px_rgba(123,209,250,0.06)] backdrop-blur-xl sm:p-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 h-52 w-52 rounded-full bg-primary/10 blur-3xl"
        />

        <header className="relative space-y-2.5">
          <h1 className="bg-linear-to-r from-white via-on-surface to-primary bg-clip-text font-headline text-3xl leading-tight tracking-wide text-transparent uppercase sm:text-4xl">
            Extractor de comprobantes
          </h1>
          <p className="leading-relaxed text-on-surface-variant">
            Subí la foto o el PDF de un ticket y te devuelve sus datos.
          </p>
        </header>

        <div className="flex items-start gap-3 rounded-xl border border-primary/15 bg-surface-container/60 px-4 py-3 text-sm text-on-surface-variant inset-shadow-sm backdrop-blur-sm">
          <svg aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-primary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"
            />
          </svg>
          <p className="leading-relaxed">
            Usá comprobantes de ejemplo: el archivo se procesa con la capa gratuita de Gemini, y Google puede usarlo
            para mejorar sus productos.
          </p>
        </div>

        <Extractor />
      </main>
    </div>
  );
}
