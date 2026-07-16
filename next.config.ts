import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
