import { type ReactNode } from "react";

interface LegalSectionProps {
  id: string;
  number: string;
  title: string;
  children: ReactNode;
}

export function LegalSection({
  id,
  number,
  title,
  children,
}: LegalSectionProps) {
  return (
    <section
      id={id}
      className="scroll-mt-6 space-y-3 border-b border-border pb-6 last:border-b-0 last:pb-0"
    >
      <h2 className="text-base font-bold text-foreground lg:text-lg">
        {number}. {title}
      </h2>
      <div className="space-y-3 text-sm leading-relaxed text-muted-foreground break-words">
        {children}
      </div>
    </section>
  );
}
