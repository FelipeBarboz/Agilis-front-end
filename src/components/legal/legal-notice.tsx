import { Info } from "lucide-react";

interface LegalNoticeProps {
  text: string;
}

export function LegalNotice({ text }: LegalNoticeProps) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm leading-relaxed text-foreground">
      <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
      <p>
        <span className="font-semibold">Aviso: </span>
        {text}
      </p>
    </div>
  );
}
