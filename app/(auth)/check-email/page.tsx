/**
 * /check-email — Página después de signup
 * Instruye al usuario a verificar su email
 */

import Link from "next/link";
import { Bone, CheckCircle2, Lightbulb } from "lucide-react";

export default function CheckEmailPage() {
  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md text-center">
        {/* Header */}
        <div className="mb-8">
          <Link href="/" className="inline-block mb-6">
            <div className="flex items-center gap-2 justify-center">
              <Bone size={28} className="text-lime-500" />
              <span className="text-2xl font-bold text-gray-900">
                JMRaciones
              </span>
            </div>
          </Link>

          <CheckCircle2 size={40} className="mx-auto mb-4 text-lime-500" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Verifica tu Email
          </h1>
          <p className="text-gray-600">
            Hemos enviado un enlace de confirmación a tu email. Por favor,
            haz clic en él para activar tu cuenta.
          </p>
        </div>

        {/* Steps */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8 text-left">
          <h2 className="font-semibold text-gray-900 mb-4">Pasos siguientes:</h2>
          <ol className="space-y-3 text-sm text-gray-700">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-lime-500 text-white flex items-center justify-center font-bold text-xs">
                1
              </span>
              <span>Revisa tu email (incluye spam)</span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-lime-500 text-white flex items-center justify-center font-bold text-xs">
                2
              </span>
              <span>Haz clic en el enlace de confirmación</span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-lime-500 text-white flex items-center justify-center font-bold text-xs">
                3
              </span>
              <span>Tu cuenta estará lista para usar</span>
            </li>
          </ol>
        </div>

        {/* Help */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8 text-sm text-blue-800">
          <p className="flex items-center gap-1 font-medium mb-1">
            <Lightbulb size={16} /> ¿No ves el email?
          </p>
          <ul className="text-left space-y-1 text-xs">
            <li>• Revisa la carpeta de Spam o Promociones</li>
            <li>• Espera unos minutos, a veces se demora</li>
          </ul>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Link href="/catalog">
            <button className="w-full bg-lime-500 text-gray-900 font-semibold py-2 rounded-lg hover:bg-lime-600 transition-colors">
              Ir al Catálogo
            </button>
          </Link>

          <Link href="/login">
            <button className="w-full bg-white text-gray-900 border border-gray-300 font-semibold py-2 rounded-lg hover:bg-gray-50 transition-colors">
              Volver a Login
            </button>
          </Link>
        </div>
      </div>
    </main>
  );
}
