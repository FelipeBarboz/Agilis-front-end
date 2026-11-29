"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProviderDeleteAccountModal } from "./provider-delete-account-modal";
import { useAuth } from "@/lib/auth/auth-context";
import { exitAccount } from "@/lib/auth/account-exit";

export function ProviderDeleteAccountCard() {
  const router = useRouter();
  const { logout } = useAuth();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const handleConfirmDelete = async () => {
    setIsDeleteModalOpen(false);
    await exitAccount({
      logout,
      navigate: () => router.push("/login"),
    });
  };

  return (
    <>
      <div className="flex flex-col gap-4 rounded-3xl border border-destructive/30 bg-destructive/5 dark:bg-card p-5 shadow-sm sm:p-8">
        <div className="flex items-center gap-3 text-destructive">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10">
            <Trash2 className="size-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Encerrar Sessão</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Sair da sua conta profissional neste dispositivo
            </p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          A exclusão permanente do cadastro ainda não está disponível. Esta ação
          apenas encerra a sessão: sua loja e seus dados permanecem salvos.
        </p>

        <div className="flex justify-end pt-1">
          <Button
            type="button"
            variant="destructive"
            onClick={() => setIsDeleteModalOpen(true)}
            className="rounded-xl text-xs font-bold px-4 py-2 cursor-pointer shadow-xs"
          >
            Encerrar sessão
          </Button>
        </div>
      </div>

      <ProviderDeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
