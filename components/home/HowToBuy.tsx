/** HowToBuy — Los tres pasos de una compra, en orden. */

const STEPS = [
  { title: "Armá tu carrito", text: "Elegí los productos y la presentación en el catálogo." },
  { title: "Mandalo por WhatsApp", text: "El mensaje ya sale escrito con tu pedido. No necesitás cuenta." },
  { title: "Coordinamos la entrega", text: "Pagás en efectivo, por transferencia o con Mercado Pago, débito o crédito." },
];

export function HowToBuy() {
  return (
    <section className="bg-cream-100 text-forest-900 px-4 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-5xl mb-8 sm:mb-12">Cómo comprar</h2>
        <ol className="grid gap-8 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="border-t-2 border-forest-900 pt-4">
              <span className="block font-extrabold text-5xl tracking-tighter mb-3">{i + 1}</span>
              <h3 className="text-xl mb-1">{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
