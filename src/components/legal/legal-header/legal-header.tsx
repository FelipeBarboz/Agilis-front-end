import {
  LegalHeaderDesktop,
  type LegalDocKind,
} from "./legal-header-desktop";
import { LegalHeaderMobile } from "./legal-header-mobile";

interface LegalHeaderProps {
  kind: LegalDocKind;
  title: string;
  updatedAt: string;
  version: string;
}

export function LegalHeader({
  kind,
  title,
  updatedAt,
  version,
}: LegalHeaderProps) {
  return (
    <>
      <div className="hidden lg:block">
        <LegalHeaderDesktop
          kind={kind}
          title={title}
          updatedAt={updatedAt}
          version={version}
        />
      </div>
      <div className="lg:hidden">
        <LegalHeaderMobile
          kind={kind}
          title={title}
          updatedAt={updatedAt}
          version={version}
        />
      </div>
    </>
  );
}
