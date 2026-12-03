import { LegalDataTableDesktop } from "./legal-data-table-desktop";
import { LegalDataTableMobile } from "./legal-data-table-mobile";

interface LegalDataTableProps {
  headers: string[];
  rows: string[][];
}

export function LegalDataTable({ headers, rows }: LegalDataTableProps) {
  return (
    <>
      <div className="hidden lg:block">
        <LegalDataTableDesktop headers={headers} rows={rows} />
      </div>
      <div className="lg:hidden">
        <LegalDataTableMobile headers={headers} rows={rows} />
      </div>
    </>
  );
}
