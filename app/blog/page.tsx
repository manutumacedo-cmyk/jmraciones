// Sin links desde la nav/home (2026-07-21): la página sigue viva en /blog
// para cuando se implemente Fase 3, pero no se promociona hasta tener
// contenido real.
export default function BlogPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-20">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Blog</h1>
        <p className="text-xl text-gray-600 mb-12">
          Fase 3: Blog será implementado aquí con artículos sobre cuidado de
          mascotas.
        </p>

        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <p className="text-gray-500">
            ⏳ Blog en construcción...
          </p>
        </div>
      </div>
    </main>
  );
}
