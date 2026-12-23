import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { SITE_URL } from "@/lib/site-url";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";

// La misma letra de las publicaciones de Instagram, servida desde el sitio.
const montserrat = localFont({
  src: "./fonts/Montserrat.woff2",
  weight: "100 900",
  variable: "--font-montserrat",
  display: "swap",
});

const title = "JM Raciones | Ración para perros y gatos";
const description =
  "Ración para perros y gatos con envíos a todo Uruguay. Mirá precios y pedí por la web o por WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s | JM Raciones" },
  description,
  openGraph: {
    title,
    description,
    type: "website",
    locale: "es_UY",
    images: [{ url: "/brand/compartir.jpg", width: 1200, height: 630 }],
  },
};

// Sin esto, los navegadores mobile renderizan asumiendo un viewport de
// ~980px y después escalan hacia abajo para que "entre" en la pantalla —
// hace que todo el sitio se vea gigante y haya que hacer zoom para usarlo.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#143614",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-UY" data-scroll-behavior="smooth" className={montserrat.variable}>
      <body>
        <AuthProvider>
          {children}
          <WhatsAppFloat />
        </AuthProvider>
      </body>
    </html>
  );
}
