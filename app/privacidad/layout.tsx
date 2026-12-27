import type { Metadata } from "next";
import { StorePage } from "@/components/StorePage";

export const metadata: Metadata = { title: "Privacidad" };

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return <StorePage>{children}</StorePage>;
}
