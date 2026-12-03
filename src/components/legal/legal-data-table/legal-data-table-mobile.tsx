interface LegalDataTableMobileProps {
  headers: string[];
  rows: string[][];
}

export function LegalDataTableMobile({
  headers,
  rows,
}: LegalDataTableMobileProps) {
  return (
    <div className="space-y-3">
      {rows.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className="space-y-2 rounded-xl border border-border bg-muted/30 p-3.5"
        >
          {row.map((cell, cellIndex) => (
            <div key={cellIndex}>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {headers[cellIndex]}
              </p>
              <p
                className={`mt-0.5 text-sm leading-relaxed break-words ${
                  cellIndex === 0
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                {cell}
              </p>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
