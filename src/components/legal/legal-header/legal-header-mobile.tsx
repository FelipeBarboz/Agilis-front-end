import Link from "next/link";
import { FileText, ShieldCheck } from "lucide-react";
import type { LegalDocKind } from "./legal-header-desktop";

interface LegalHeaderMobileProps {
  kind: LegalDocKind;
  title: string;
  updatedAt: string;
  version: string;
}

export function LegalHeaderMobile({
  kind,
  title,
  updatedAt,
  version,
}: LegalHeaderMobileProps) {
  const Icon = kind === "terms" ? FileText : ShieldCheck;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-xs">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h1 className="text-lg font-bold leading-tight text-foreground">
            {title}
          </h1>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Versão {version} • {updatedAt}
          </p>
        </div>
      </div>

      <nav
        aria-label="Documentos legais"
        className="grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-card p-1 shadow-xs"
      >
        <Link
          href="/terms"
          className={`rounded-lg px-3 py-2 text-center text-xs font-medium transition-colors ${
            kind === "terms"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          Termos de Uso
        </Link>
        <Link
          href="/privacy"
          className={`rounded-lg px-3 py-2 text-center text-xs font-medium transition-colors ${
            kind === "privacy"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          Privacidade
        </Link>
      </nav>
    </div>
  );
}
