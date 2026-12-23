/**
 * Dirección pública de la web. Cuando se conecte un dominio propio en Vercel,
 * VERCEL_PROJECT_PRODUCTION_URL pasa a ser ese dominio sin tocar el código.
 */
const host = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = host
  ? host.startsWith("http")
    ? host.replace(/\/$/, "")
    : `https://${host}`
  : "https://jmraciones.vercel.app";
