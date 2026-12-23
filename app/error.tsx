"use client";

import { StorePage } from "@/components/StorePage";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <StorePage>
      <main className="min-h-[60vh] bg-white flex items-center px-4 py-16">
        <div className="max-w-7xl w-full mx-auto text-forest-900">
          <h1 className="text-4xl sm:text-6xl">Algo falló al cargar</h1>
          <p className="mt-4 mb-8 text-lg text-ink-500">
            Probá de nuevo. Si sigue igual, escribinos por WhatsApp.
          </p>
          <button onClick={reset} className="btn-primary">
            Probar de nuevo
          </button>
        </div>
      </main>
    </StorePage>
  );
}
