import Link from "next/link";
import { FileText, ShieldCheck } from "lucide-react";

export type LegalDocKind = "terms" | "privacy";

interface LegalHeaderVariantProps {
  kind: LegalDocKind;
  title: string;
  updatedAt: string;
  version: string;
}

export function LegalHeaderDesktop({
  kind,
  title,
  updatedAt,
  version,
}: LegalHeaderVariantProps) {
  const Icon = kind === "terms" ? FileText : ShieldCheck;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-xs">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Versão {version} • Última atualização: {updatedAt}
          </p>
        </div>
      </div>

      <nav
        aria-label="Documentos legais"
        className="flex items-center gap-2 rounded-xl border border-border bg-card p-1 shadow-xs"
      >
        <Link
          href="/terms"
          className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
            kind === "terms"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          Termos de Uso
        </Link>
        <Link
          href="/privacy"
          className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
            kind === "privacy"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          Política de Privacidade
        </Link>
      </nav>
    </div>
  );
}
