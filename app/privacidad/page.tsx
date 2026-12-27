import Link from "next/link";

const WHATSAPP = "https://wa.me/59891420496";

const SECTIONS: { title: string; text: React.ReactNode }[] = [
  {
    title: "1. Quiénes somos",
    text: "JM Raciones es una tienda de alimentos y productos para animales de Montevideo, Uruguay. Esta página explica qué datos usamos y para qué.",
  },
  {
    title: "2. Qué datos usamos",
    text: "Para comprar no hace falta crear una cuenta. El carrito se guarda en tu propio navegador. Cuando mandás el pedido por WhatsApp recibimos lo que vos escribís: tu nombre, tu teléfono, tu dirección y lo que pediste. Si en algún momento creaste una cuenta, guardamos también tu email.",
  },
  {
    title: "3. Para qué los usamos",
    text: "Para preparar tu pedido, coordinar la entrega y el pago, y responder tus consultas. No vendemos tus datos ni los usamos para otra cosa.",
  },
  {
    title: "4. Con quién se comparten",
    text: "Con quien hace el envío, solo lo necesario para que te llegue. La web y su base de datos funcionan sobre los servicios de Vercel y Supabase. Si pagás con Mercado Pago, los datos de tu tarjeta los maneja Mercado Pago: nosotros no los vemos.",
  },
  {
    title: "5. Instagram y Facebook",
    text: "Usamos las herramientas de Meta únicamente para publicar en nuestras propias cuentas de Instagram y Facebook. Por esa conexión no pedimos ni guardamos datos de quienes visitan la web o nos siguen.",
  },
  {
    title: "6. Cómo borrar tus datos",
    text: (
      <>
        Podés pedirnos que te digamos qué datos tuyos tenemos, que los corrijamos o que los borremos. Escribinos por{" "}
        <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="underline">
          WhatsApp al 091 420 496
        </a>{" "}
        desde el número con el que hiciste el pedido.
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-[70vh] bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <Link href="/" className="text-forest-900 hover:underline text-sm">
          ← Volver al inicio
        </Link>
        <h1 className="text-4xl font-bold text-gray-900 mt-4 mb-2">Privacidad</h1>
        <p className="text-gray-500 mb-10">Última actualización: diciembre de 2026</p>
        <div className="bg-white rounded-lg shadow-sm p-8 space-y-8 text-gray-700 leading-relaxed">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-bold text-gray-900 mb-2">{section.title}</h2>
              <p>{section.text}</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
