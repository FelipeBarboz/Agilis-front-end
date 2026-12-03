"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Link2,
  Copy,
  Check,
  Shield,
  AlertCircle,
  X,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Position } from "@/lib/constants/store-roles";
import {
  createStoreInvite,
  getStoreInvites,
  type InviteRole,
} from "@/lib/services/store-invites-service";
import { getMyStores } from "@/lib/services/stores-service";
import {
  inviteUrlWithPosition,
  readInvitePosition,
  saveInvitePosition,
  type InvitePositionMetadata,
} from "@/lib/services/invite-metadata";
import {
  safeRequestMessage,
  withSingleNetworkRetry,
} from "@/lib/network/request-failures";

interface GenerateInviteModalProps {
  position: Position | null;
  isOpen: boolean;
  onClose: () => void;
  storeId?: string;
}

function resolveApiRole(position: Position): InviteRole {
  const idUpper = position.id.toUpperCase();
  const titleUpper = position.title.toUpperCase();
  if (
    idUpper === "ADMIN" ||
    idUpper === "1" ||
    titleUpper.includes("ADMIN") ||
    titleUpper.includes("GERENTE")
  ) {
    return "ADMIN";
  }
  return "EMPLOYEE";
}

export function GenerateInviteModal({
  position,
  isOpen,
  onClose,
  storeId: propStoreId,
}: GenerateInviteModalProps) {
  const [copied, setCopied] = useState(false);
  const [inviteCode, setInviteCode] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [inviteMetadata, setInviteMetadata] = useState<InvitePositionMetadata>(
    {}
  );
  const resolvedStoreIdRef = useRef(propStoreId ?? "");
  const lastForceNewRef = useRef(false);

  useEffect(() => {
    resolvedStoreIdRef.current = propStoreId ?? "";
  }, [propStoreId]);

  const generateOrFetchInvite = useCallback(
    async (forceNew = false) => {
      if (!position) return;

      lastForceNewRef.current = forceNew;
      setIsLoading(true);
      setErrorMessage(null);

      try {
        let targetStoreId = propStoreId?.trim()
          ? propStoreId
          : resolvedStoreIdRef.current;
        if (!targetStoreId && typeof window !== "undefined") {
          const stored =
            localStorage.getItem("current_store_id") ??
            localStorage.getItem("active_store_id") ??
            "";
          if (stored && !stored.startsWith("store-super")) {
            targetStoreId = stored;
          }
        }

        if (!targetStoreId) {
          const stores = await getMyStores();
          targetStoreId = stores[0]?.storeId ?? "";
        }

        if (!targetStoreId) {
          throw new Error("Identificador da loja não encontrado.");
        }

        resolvedStoreIdRef.current = targetStoreId;
        const role = resolveApiRole(position);

        if (!forceNew) {
          // Só leituras são retentadas: repetir o POST pode criar dois convites.
          const existing = await withSingleNetworkRetry(() =>
            getStoreInvites(targetStoreId)
          );
          const validExisting = existing.find(
            (inv) =>
              inv.valid &&
              inv.role === role &&
              (inv.positionId === position.id ||
                readInvitePosition(inv.code).positionId === position.id)
          );
          if (validExisting) {
            const cachedMeta = readInvitePosition(validExisting.code);
            const resolvedMeta: InvitePositionMetadata = {
              positionId: cachedMeta.positionId ?? position.id,
              positionTitle: cachedMeta.positionTitle ?? position.title,
              positionPermissions:
                cachedMeta.positionPermissions ?? position.permissions,
            };
            saveInvitePosition(validExisting.code, resolvedMeta);
            setInviteCode(validExisting.code);
            setInviteMetadata(resolvedMeta);
            return;
          }
        }

        const created = await createStoreInvite(targetStoreId, {
          role,
          positionId: position.id,
          expirationDays: 7,
          maxUses: 10,
        });
        const metadata: InvitePositionMetadata = {
          positionId: position.id,
          positionTitle: position.title,
          positionPermissions: position.permissions,
        };
        saveInvitePosition(created.code, metadata);
        setInviteMetadata(metadata);
        setInviteCode(created.code);
      } catch (err) {
        setErrorMessage(
          safeRequestMessage(
            err,
            "Não foi possível gerar o link agora. Tente novamente."
          )
        );
      } finally {
        setIsLoading(false);
      }
    },
    [position, propStoreId]
  );

  useEffect(() => {
    if (isOpen && position) {
      setInviteCode("");
      setInviteMetadata({});
      void generateOrFetchInvite(false);
    }
  }, [isOpen, position, generateOrFetchInvite]);

  if (!isOpen || !position) return null;

  const appBaseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
    (typeof window !== "undefined" ? window.location.origin : "");

  const inviteUrl = inviteCode
    ? inviteUrlWithPosition(`${appBaseUrl}/invite/${inviteCode}`, inviteMetadata)
    : "";

  const handleCopy = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback manual
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Link2 className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Gerar Link de Convite
              </h2>
              <p className="text-xs text-muted-foreground">
                Cargo: {position.title}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Content */}
        <div className="my-5 flex flex-col gap-4">
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="size-5 text-primary shrink-0 mt-0.5" />
              <div className="text-xs text-foreground leading-relaxed space-y-1">
                <p className="font-semibold text-primary">
                  Como funciona este convite?
                </p>
                <p className="text-muted-foreground">
                  1. Envie este link para o profissional ou peça para ele colar
                  na tela de <strong>Lojas</strong>.
                </p>
                <p className="text-muted-foreground">
                  2. Ao aceitar o convite com a conta dele, o vínculo com a loja
                  é criado automaticamente como <strong>{position.title}</strong>.
                </p>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Link de Convite do Cargo
              </label>
              <button
                type="button"
                disabled={isLoading}
                onClick={() => void generateOrFetchInvite(true)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw
                  className={`size-3 ${isLoading ? "animate-spin" : ""}`}
                />
                <span>Gerar novo código</span>
              </button>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-muted/40 py-3 text-xs text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-primary" />
                <span>Gerando link de convite...</span>
              </div>
            ) : errorMessage ? (
              <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">
                <p>{errorMessage}</p>
                <button
                  type="button"
                  onClick={() =>
                    void generateOrFetchInvite(lastForceNewRef.current)
                  }
                  className="mt-2 inline-flex items-center gap-1 font-semibold underline underline-offset-2 cursor-pointer"
                >
                  <RefreshCw className="size-3" />
                  Tentar novamente
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={inviteUrl}
                  className="flex-1 rounded-xl border border-border bg-muted/50 px-3.5 py-2.5 text-xs font-mono text-foreground focus:outline-none select-all"
                />
                <Button
                  type="button"
                  onClick={handleCopy}
                  disabled={!inviteUrl}
                  className="gap-2 rounded-xl shrink-0 cursor-pointer text-xs font-semibold"
                >
                  {copied ? (
                    <>
                      <Check className="size-4 text-emerald-300" />
                      <span>Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-4" />
                      <span>Copiar</span>
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>

          {/* Permissões concedidas pelo cargo */}
          <div className="rounded-2xl border border-border bg-muted/30 p-3.5">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
              Permissões que o convidado terá:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {position.permissions.map((permId) => (
                <span
                  key={permId}
                  className="inline-flex items-center gap-1 rounded-md bg-card border border-border px-2 py-1 text-xs text-foreground"
                >
                  <Shield className="size-3 text-primary" />
                  {permId === "manage_appointments" &&
                    "Gerenciar atendimentos"}
                  {permId === "access_chats" && "Acessar chats"}
                  {permId === "access_reports" && "Relatórios e métricas"}
                  {permId === "store_settings" && "Configurações da loja"}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-3 border-t border-border">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="rounded-xl border-border hover:bg-muted text-xs cursor-pointer"
          >
            Fechar
          </Button>
        </div>
      </div>
    </div>
  );
}
