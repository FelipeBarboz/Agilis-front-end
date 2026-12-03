import type { Metadata } from "next";
import { TermsContent } from "./_components/terms-content";

export const metadata: Metadata = {
  title: "Termos de Uso | Agilis",
  description: "Termos de Uso da plataforma Agilis Services.",
};

export default function TermsPage() {
  return <TermsContent />;
}
