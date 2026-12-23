import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "JMRaciones - Alimentos para Mascotas",
  description:
    "Tienda online de alimentos y productos premium para perros, gatos y otras mascotas.",
  keywords:
    "alimentos mascotas, perros, gatos, comida premium, veterinaria",
  openGraph: {
    title: "JMRaciones",
    description: "Alimentos premium para tus mascotas",
    type: "website",
  },
};

// Sin esto, los navegadores mobile renderizan asumiendo un viewport de
// ~980px y después escalan hacia abajo para que "entre" en la pantalla —
// hace que todo el sitio se vea gigante y haya que hacer zoom para usarlo.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" data-scroll-behavior="smooth">
      <body className={inter.className}>
        <AuthProvider>
          {children}
          <WhatsAppFloat />
        </AuthProvider>
      </body>
    </html>
  );
}
