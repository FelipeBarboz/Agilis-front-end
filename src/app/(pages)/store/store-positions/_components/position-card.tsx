"use client";

import { Briefcase, Users, Pencil, Trash2, Shield, Link2, Crown, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Position } from "@/lib/mocks/positions";

const PERMISSION_LABELS: Record<string, string> = {
  manage_appointments: "Atendimentos",
  access_chats: "Chats",
  access_reports: "Relatórios",
  store_settings: "Configurações",
};

interface PositionCardProps {
  position: Position;
  onEdit: (position: Position) => void;
  onDelete: (position: Position) => void;
  onInvite?: (position: Position) => void;
  /** Quando true, desabilita edição/exclusão e mostra badge de cargo fixo */
  isOwner?: boolean;
}

export function PositionCard({ position, onEdit, onDelete, onInvite, isOwner = false }: PositionCardProps) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border bg-card shadow-xs transition-all group ${
      isOwner
        ? "border-amber-500/30 bg-amber-500/5 hover:border-amber-500/50"
        : "border-border hover:border-primary/30"
    }`}>
      <div className="flex items-start gap-4">
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl shrink-0 group-hover:scale-105 transition-transform ${
          isOwner ? "bg-amber-500/15 text-amber-600 dark:text-amber-400" : "bg-primary/10 text-primary"
        }`}>
          {isOwner ? <Crown className="size-5" /> : <Briefcase className="size-5" />}
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-foreground text-base">
              {position.title}
            </h3>
            {isOwner ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <Lock className="size-3" />
                Cargo fixo
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                <Users className="size-3" />
                {position.employeeCount} {position.employeeCount === 1 ? "funcionário" : "funcionários"}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl mt-0.5">
            {position.description}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            {position.permissions && position.permissions.length > 0 ? (
              position.permissions.map((permId) => (
                <span
                  key={permId}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    isOwner
                      ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                      : "bg-primary/10 text-primary"
                  }`}
                >
                  <Shield className="size-3" />
                  {PERMISSION_LABELS[permId] || permId}
                </span>
              ))
            ) : (
              <span className="text-xs text-muted-foreground italic">
                Nenhuma permissão especial
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-border w-full sm:w-auto justify-end">
        {isOwner ? (
          <span className="text-xs text-muted-foreground italic px-2">
            Não pode ser removido
          </span>
        ) : (
          <>
            {onInvite && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onInvite(position)}
                className="gap-1.5 rounded-xl border-primary/30 bg-primary/5 hover:bg-primary/15 text-primary h-9 cursor-pointer"
                title="Gerar link de convite para este cargo"
              >
                <Link2 className="size-3.5" />
                <span className="text-xs font-semibold">Convidar</span>
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(position)}
              className="gap-1.5 rounded-xl border-border hover:bg-muted text-foreground h-9 cursor-pointer"
              title="Editar cargo"
            >
              <Pencil className="size-3.5" />
              <span className="text-xs font-semibold">Editar</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDelete(position)}
              className="gap-1.5 rounded-xl border-border hover:border-destructive/30 hover:bg-destructive/10 text-muted-foreground hover:text-destructive h-9 cursor-pointer"
              title="Excluir cargo"
            >
              <Trash2 className="size-3.5" />
              <span className="text-xs font-semibold">Excluir</span>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
