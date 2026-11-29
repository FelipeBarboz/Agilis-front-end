"use client";

import { MapPin, ArrowRight, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

interface NoAddressModalMobileProps {
  open: boolean;
  onClose: () => void;
}

export function NoAddressModalMobile({ open, onClose }: NoAddressModalMobileProps) {
  const router = useRouter();

  // Fecha com Escape e trava scroll do body
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  function handleGoToAddresses() {
    onClose();
    router.push("/addresses/add");
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end" role="dialog" aria-modal="true">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Bottom sheet */}
      <div className="relative z-10 w-full bg-card rounded-t-2xl shadow-xl ring-1 ring-foreground/10 px-6 pb-10 pt-6 flex flex-col gap-6">
        {/* Alça visual */}
        <div className="w-10 h-1 rounded-full bg-border mx-auto" />

        {/* Botão fechar */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Fechar"
        >
          <X size={20} />
        </button>

        {/* Ícone + título + descrição */}
        <div className="flex flex-col items-center text-center gap-4">
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-primary/10">
            <MapPin size={28} className="text-primary" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground">Endereço necessário</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Para agendar um serviço, você precisa ter ao menos um endereço
              cadastrado no seu perfil. O prestador precisará saber onde
              realizar o atendimento.
            </p>
          </div>
        </div>

        {/* Ações */}
        <div className="flex flex-col gap-3">
          <Button
            onClick={handleGoToAddresses}
            className="w-full h-12 gap-2 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 cursor-pointer"
          >
            Adicionar endereço
            <ArrowRight size={16} />
          </Button>
          <Button
            variant="ghost"
            onClick={onClose}
            className="w-full h-11 rounded-xl text-muted-foreground hover:text-foreground cursor-pointer"
          >
            Cancelar
          </Button>
        </div>
      </div>
    </div>
  );
}
