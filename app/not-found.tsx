import Link from "next/link";
import { StorePage } from "@/components/StorePage";

export default function NotFound() {
  return (
    <StorePage>
      <main className="min-h-[60vh] bg-white flex items-center px-4 py-16">
        <div className="max-w-7xl w-full mx-auto text-forest-900">
          <h1 className="text-4xl sm:text-6xl">No encontramos esa página</h1>
          <p className="mt-4 mb-8 text-lg text-ink-500">
            Puede que el link sea viejo o que el producto ya no esté.
          </p>
          <Link href="/catalog" className="btn-primary inline-block">
            Ver el catálogo
          </Link>
        </div>
      </main>
    </StorePage>
  );
}
