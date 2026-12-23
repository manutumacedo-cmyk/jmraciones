import { StorePage } from "@/components/StorePage";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <StorePage>{children}</StorePage>;
}
