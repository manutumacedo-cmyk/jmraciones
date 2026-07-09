import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">JMRaciones</h1>
          <div className="flex gap-4">
            <Link href="/catalog" className="text-gray-600 hover:text-blue-600">
              Catálogo
            </Link>
            <Link href="/blog" className="text-gray-600 hover:text-blue-600">
              Blog
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center">
          <h2 className="text-5xl font-bold text-gray-900 mb-4">
            JMRaciones
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Alimentos premium y productos de calidad para tus mascotas
          </p>

          <div className="flex gap-4 justify-center mb-12">
            <Link
              href="/catalog"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-semibold"
            >
              Ir al Catálogo
            </Link>
            <Link
              href="/blog"
              className="bg-gray-200 text-gray-900 px-8 py-3 rounded-lg hover:bg-gray-300 font-semibold"
            >
              Leer Blog
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <div className="text-4xl mb-4">🐕</div>
            <h3 className="text-xl font-semibold mb-2">Para Perros</h3>
            <p className="text-gray-600">
              Alimentos nutritivos y sabrosos para tus perros
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <div className="text-4xl mb-4">🐱</div>
            <h3 className="text-xl font-semibold mb-2">Para Gatos</h3>
            <p className="text-gray-600">
              Productos especialmente formulados para felinos
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <div className="text-4xl mb-4">✅</div>
            <h3 className="text-xl font-semibold mb-2">Calidad Garantizada</h3>
            <p className="text-gray-600">
              Marcas confiables y productos premium
            </p>
          </div>
        </div>
      </div>

      <footer className="bg-gray-900 text-white py-8 mt-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>&copy; 2026 JMRaciones. Todos los derechos reservados.</p>
          <p className="text-gray-400 text-sm mt-2">
            Powered by Next.js + Supabase
          </p>
        </div>
      </footer>
    </main>
  );
}
