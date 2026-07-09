import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
