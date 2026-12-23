import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Catálogo y precios | JM Raciones", template: "%s | JM Raciones" },
  description:
    "Precios de ración para perros y gatos: Biofresh, Pro Plan, Equilíbrio, Royal Canin, Frost, Maxine y más. Envíos a todo Uruguay.",
};

export default function CatalogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
