"use client";

import Link from "next/link";
import { useSiteSettings } from "@/hooks/useSiteSettings";

export default function TermsPage() {
  const { whatsappNumber } = useSiteSettings();
  const whatsappHref = whatsappNumber ? `https://wa.me/${whatsappNumber}` : null;

  return (
    <main className="min-h-[70vh] bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <Link href="/" className="text-forest-900 hover:underline text-sm">
          ← Volver al inicio
        </Link>

        <h1 className="text-4xl font-bold text-gray-900 mt-4 mb-2">
          Términos y Condiciones
        </h1>
        <p className="text-gray-500 mb-10">Última actualización: diciembre de 2026</p>

        <div className="bg-white rounded-lg shadow-sm p-8 space-y-8 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              1. Sobre JM Raciones
            </h2>
            <p>
              JM Raciones es una tienda online de alimentos y productos premium
              para perros, gatos y otras mascotas. Al crear una cuenta o
              realizar una compra en este sitio, aceptás los términos
              descritos a continuación.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              2. Productos y precios
            </h2>
            <p>
              Los precios publicados están expresados en pesos uruguayos y no incluyen el envío.
              Pueden actualizarse sin previo aviso. La disponibilidad de stock
              se muestra en cada ficha de producto y puede variar entre el
              momento en que agregás un producto al carrito y la confirmación
              de la orden.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              3. Métodos de pago
            </h2>
            <p className="mb-2">Ofrecemos dos formas de pagar tu pedido:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>
                <strong>Transferencia bancaria</strong>: al confirmar la compra
                te pasamos los datos para transferir. La orden queda como
                &quot;pendiente de pago&quot; hasta que confirmemos la
                recepción.
              </li>
              <li>
                <strong>Coordinación por WhatsApp</strong>: podés pagar por
                transferencia bancaria o en efectivo al momento del retiro o
                la entrega, coordinando los detalles directamente con
                nosotros por chat. En este caso tu orden queda como
                &quot;pendiente de pago&quot; hasta que confirmemos la
                recepción.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              4. Envíos y entregas
            </h2>
            <p>
              Coordinamos la entrega de tu pedido según la dirección
              indicada en el checkout. Los tiempos y costos de envío se
              informan antes de confirmar la compra y pueden variar según la
              zona.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              5. Cuenta de usuario
            </h2>
            <p>
              Podés pedir por WhatsApp sin registrarte. Para comprar desde la
              web necesitás crear una cuenta con tu email (o
              ingresar con Google) y confirmar tu dirección de correo. Sos
              responsable de mantener la confidencialidad de tu contraseña y
              de toda la actividad realizada desde tu cuenta.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              6. Cambios y devoluciones
            </h2>
            <p>
              Si recibiste un producto en mal estado o distinto al que
              pediste, contactanos por WhatsApp dentro de las 48 horas de
              recibida tu compra para coordinar el cambio o la devolución.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              7. Contacto
            </h2>
            <p>
              Ante cualquier duda sobre estos términos, tu compra o tus
              datos, podés escribirnos por{" "}
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-forest-900 hover:underline"
                >
                  WhatsApp
                </a>
              ) : (
                "WhatsApp"
              )}
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
