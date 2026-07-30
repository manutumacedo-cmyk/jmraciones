/**
 * Normalización de tags de producto.
 *
 * Los tags se cargan a mano desde el admin, así que el mismo concepto entra
 * escrito de varias formas: "Perro", "perro", "Perros". Sin normalizar, cada
 * variante es un filtro distinto y hacer clic en "Perro" muestra 1 producto
 * de los 4 que son de perros.
 *
 * La clave normalizada agrupa; `displayTag` es lo que ve el cliente.
 */

/**
 * Clave de agrupación: sin espacios, en minúsculas y en singular.
 * "Perros" → "perro", "Castrados" → "castrado".
 */
export function normalizeTag(tag: string): string {
  const clean = tag.trim().toLowerCase();
  // Plural simple del español. El corte de longitud evita comerse palabras
  // cortas que terminan en s de forma legítima ("mas", "res").
  if (clean.length > 3 && clean.endsWith("s")) {
    return clean.slice(0, -1);
  }
  return clean;
}

/** Etiqueta visible para el cliente: "perros" → "Perro". */
export function displayTag(tag: string): string {
  const normalized = normalizeTag(tag);
  if (!normalized) return "";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

/**
 * Lista de tags únicos (por clave normalizada) lista para mostrar,
 * ordenada alfabéticamente.
 */
export function uniqueDisplayTags(tags: string[]): string[] {
  const byKey = new Map<string, string>();
  for (const tag of tags) {
    const key = normalizeTag(tag);
    if (key && !byKey.has(key)) {
      byKey.set(key, displayTag(tag));
    }
  }
  return Array.from(byKey.values()).sort((a, b) => a.localeCompare(b));
}
