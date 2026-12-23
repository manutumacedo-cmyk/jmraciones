import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Se compra sin cuenta, desde el carrito a WhatsApp. El checkout y el registro
  // quedan en el código por si más adelante se conecta el pago online.
  async redirects() {
    return [
      { source: "/checkout", destination: "/catalog", permanent: false },
      { source: "/signup", destination: "/catalog", permanent: false },
    ];
  },
  images: {
    unoptimized: true,
  },
  // Sin esto, Next.js 15 rechaza el WebSocket de Fast Refresh cuando se entra
  // por la IP de red local (ej. desde el celular en el mismo Wi-Fi) en vez de
  // localhost, y el overlay de dev muestra un error "[object Event]" en toda
  // página. Solo afecta al modo desarrollo, no a producción.
  allowedDevOrigins: ["192.168.1.99"],
};

export default nextConfig;
