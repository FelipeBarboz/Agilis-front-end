"use client";

import { NoAddressModalDesktop } from "./no-address-modal-desktop";
import { NoAddressModalMobile } from "./no-address-modal-mobile";

interface NoAddressModalProps {
  open: boolean;
  onClose: () => void;
}

export function NoAddressModal({ open, onClose }: NoAddressModalProps) {
  return (
    <>
      <div className="hidden lg:block">
        <NoAddressModalDesktop open={open} onClose={onClose} />
      </div>

      <div className="lg:hidden">
        <NoAddressModalMobile open={open} onClose={onClose} />
      </div>
    </>
  );
}
