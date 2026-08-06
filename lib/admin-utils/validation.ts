/**
 * Traducción de errores técnicos a mensajes que el dueño pueda accionar.
 *
 * Las rutas de admin devolvían "Validation failed" y el error crudo de
 * Postgres, que en pantalla no dicen qué corregir. Estas funciones son puras
 * para poder testearlas sin base ni servidor.
 */

import type { ZodError } from "zod";

/** Nombre de campo en la DB → cómo lo llama el formulario del admin. */
const FIELD_LABELS: Record<string, string> = {
  name: "el nombre",
  slug: "la dirección web (se arma sola con el nombre)",
  category_id: "la categoría",
  brand_id: "la marca",
  base_price: "el precio",
  price: "el precio de venta",
  cost_price: "el precio de costo",
  stock: "el stock",
  weight_kg: "el peso",
  sku: "el código (SKU)",
  image_url: "la foto",
  discount_percent: "el descuento",
  description: "la descripción",
  tags: "las etiquetas",
};

function label(field: string): string {
  return FIELD_LABELS[field] || `el campo "${field}"`;
}

/**
 * Mensaje único a partir de un ZodError, nombrando los campos como los ve el
 * dueño en pantalla. Los errores de forma (`formErrors`) se dejan pasar tal
 * cual porque ya son mensajes escritos a mano en el schema.
 */
export function validationMessage(error: ZodError): string {
  const { fieldErrors, formErrors } = error.flatten();

  const fields = Object.keys(fieldErrors).map(label);
  if (fields.length > 0) {
    return `Revisá ${fields.join(", ")}: falta completar o el valor no es válido.`;
  }

  if (formErrors.length > 0) return formErrors.join(". ");

  return "Hay datos incompletos o inválidos en el formulario.";
}

/**
 * Errores de Postgres que el dueño puede resolver solo. El resto se devuelve
 * sin tocar para no ocultar información al depurar.
 */
export function friendlyDbError(message: string): string {
  if (/duplicate key|already exists/i.test(message)) {
    if (/slug/i.test(message)) {
      // El slug se deriva del nombre y se numera solo, así que un choque acá
      // significa que el nombre es prácticamente idéntico a otro ya cargado.
      return "Ya existe un producto con ese nombre. Cambialo un poco para diferenciarlo.";
    }
    if (/sku/i.test(message)) {
      return "Ya existe una ración con ese código (SKU). Usá otro o dejá que se genere solo.";
    }
    return "Ese dato ya está usado por otro registro. Probá con uno distinto.";
  }

  return message;
}
