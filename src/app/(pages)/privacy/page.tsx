import type { Metadata } from "next";
import { PrivacyContent } from "./_components/privacy-content";

export const metadata: Metadata = {
  title: "Política de Privacidade | Agilis",
  description: "Política de Privacidade da plataforma Agilis Services.",
};

export default function PrivacyPage() {
  return <PrivacyContent />;
}
