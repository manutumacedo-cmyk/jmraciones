/**
 * Admin Layout — Proporciona la estructura de Admin a todas las rutas /admin/*
 */

import { AdminLayout } from "@/components/AdminLayout";

export const metadata = {
  title: "Admin Panel - JM Raciones",
  description: "Panel de administración",
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminLayout>{children}</AdminLayout>;
}
