/**
 * NewProductGuide — explica en tres líneas qué hace falta para publicar un
 * producto y qué se puede dejar para después. Va arriba del formulario de alta.
 */

const STEPS = [
  {
    title: "Cargá lo básico",
    body: "Foto, nombre, categoría y la primera presentación con su precio. Nada más.",
  },
  {
    title: "La foto se ajusta sola",
    body: "Subí la que tengas —del celular, de WhatsApp, del proveedor—. Se recorta cuadrada y se optimiza automáticamente.",
  },
  {
    title: "El resto queda para después",
    body: "Al guardar entrás a la ficha del producto, donde podés agregar más presentaciones, descripción, descuentos y destacarlo en el home.",
  },
];

export function NewProductGuide() {
  return (
    <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-5">
      <h2 className="text-sm font-bold text-gray-900 mb-3">
        Cómo publicar un producto
      </h2>
      <ol className="space-y-3">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-900 text-xs font-bold text-white">
              {i + 1}
            </span>
            <p className="text-sm text-gray-700">
              <span className="font-semibold text-gray-900">{step.title}.</span>{" "}
              {step.body}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
