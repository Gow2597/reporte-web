"use client";

import { useState } from "react";
import { AuditResult } from "@/lib/types/audit";
import { AuditReport } from "@/components/AuditReport";

// Isotipo de PixelForge: un "pixel" cuadrado con una chispa de forja saliendo.
function PixelForgeMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="4"
        className="fill-forge-500/15 stroke-forge-500"
        strokeWidth="1.5"
      />
      <path
        d="M13 6.5 8.5 13H12l-1 4.5L15.5 11H12l1-4.5Z"
        className="fill-forge-400"
      />
    </svg>
  );
}

// Spinner de carga: aro que gira, hereda el color vía currentColor.
function Spinner({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`animate-spin ${className ?? ""}`}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="3"
        className="opacity-25"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AuditResult | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!url.trim()) {
      setError("Ingresá una URL.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Error al correr la auditoría.");
      }
      // El POST corre la auditoría completa y devuelve el reporte.
      setResult(data as AuditResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error inesperado.");
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <AuditReport audit={result} onReset={() => setResult(null)} />
    );
  }

  return (
    <main className="relative mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-4 py-16">
      <header className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-4 sm:px-6">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300">
          <PixelForgeMark className="h-5 w-5" />
          PixelForge
        </span>
        <a
          href="https://pixelforge.com.ar/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-forge-500/40 bg-forge-500/10 px-3 py-1.5 text-sm font-medium text-forge-300 transition hover:border-forge-500 hover:bg-forge-500/20"
        >
          Ir a la web de PixelForge
          <span aria-hidden="true">↗</span>
        </a>
      </header>

      <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-ink-700 bg-ink-800/60 px-4 py-1 text-xs text-slate-400">
        <span className="h-2 w-2 rounded-full bg-forge-400" />
        Auditoría web en segundos
      </div>

      <h1 className="bg-gradient-to-b from-white to-forge-400 bg-clip-text text-center text-5xl font-bold tracking-tight text-transparent sm:text-6xl">
        PixelForge
      </h1>
      <p className="mt-3 text-center text-lg font-medium text-forge-400 sm:text-xl">
        Forjamos webs impecables, pixel a pixel.
      </p>
      <p className="mt-4 max-w-xl text-center text-slate-400">
        Analizá cualquier sitio en SEO, performance, accesibilidad, seguridad y
        código. Puntaje y recomendaciones accionables.
      </p>

      <form onSubmit={handleSubmit} className="mt-10 w-full max-w-xl">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            inputMode="url"
            autoComplete="off"
            placeholder="ejemplo.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={loading}
            className="flex-1 rounded-xl border border-ink-700 bg-ink-800 px-5 py-4 text-lg text-white placeholder:text-slate-500 outline-none transition focus:border-forge-500 focus:ring-2 focus:ring-forge-500/30 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-forge-500 px-8 py-4 text-lg font-semibold text-ink-950 transition hover:bg-forge-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <Spinner className="h-5 w-5" />}
            {loading ? "Analizando…" : "Auditar"}
          </button>
        </div>
        {error && (
          <p className="mt-3 text-sm text-red-400" role="alert">
            {error}
          </p>
        )}
      </form>

      {loading && (
        <p className="mt-8 inline-flex items-center gap-2 text-sm text-slate-500">
          <Spinner className="h-4 w-4 text-forge-400" />
          Analizando el sitio… suele tardar entre 10 y 30 segundos.
        </p>
      )}
    </main>
  );
}
