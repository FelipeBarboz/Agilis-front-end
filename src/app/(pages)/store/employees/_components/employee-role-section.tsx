"use client";

import { ShieldCheck, UserCheck, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SELECTABLE_ROLES, type Position } from "@/lib/constants/store-roles";

interface EmployeeRoleSectionProps {
  employeeName: string;
  selectedRole: string;
  isEditingRole: boolean;
  isSavingRole?: boolean;
  isOwner?: boolean;
  availablePositions?: Position[];
  onToggleEditRole: () => void;
  onSelectRole: (position: Position) => void;
  onGenerateLink?: (position: Position) => void;
  selectedPositionObj?: Position;
}

export function EmployeeRoleSection({
  employeeName,
  selectedRole,
  isEditingRole,
  isSavingRole = false,
  isOwner = false,
  availablePositions,
  onToggleEditRole,
  onSelectRole,
  onGenerateLink,
  selectedPositionObj,
}: EmployeeRoleSectionProps) {
  const positionsToShow =
    availablePositions && availablePositions.length > 0
      ? availablePositions
      : SELECTABLE_ROLES;

  return (
    <div className="rounded-2xl border border-border bg-muted/20 p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-foreground font-bold text-sm">
          <ShieldCheck className="size-4 text-primary" />
          <span>Cargo e Função</span>
        </div>
        {!isOwner && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSavingRole}
            onClick={onToggleEditRole}
            className="rounded-xl text-xs font-semibold h-8 border-border hover:bg-muted cursor-pointer"
          >
            {isEditingRole ? "Fechar Opções" : "Atribuir / Editar Cargo"}
          </Button>
        )}
      </div>

      {isEditingRole && !isOwner ? (
        <div className="flex flex-col gap-2 pt-2 border-t border-border animate-fade-in">
          <span className="text-xs font-medium text-muted-foreground">
            Selecione o cargo para {employeeName}:
          </span>
          <div className="grid grid-cols-1 gap-2">
            {positionsToShow.map((pos) => {
              const isSelected =
                selectedPositionObj?.id === pos.id || selectedRole === pos.title;
              return (
                <div
                  key={pos.id}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-xl border transition-all text-sm",
                    isSelected
                      ? "border-primary bg-primary/10 text-primary font-bold shadow-xs"
                      : "border-border bg-card text-foreground"
                  )}
                >
                  {/* Área clicável para selecionar o cargo */}
                  <button
                    type="button"
                    disabled={isSavingRole}
                    onClick={() => onSelectRole(pos)}
                    className="flex flex-1 flex-col text-left cursor-pointer min-w-0 disabled:opacity-50"
                  >
                    <span>{pos.title}</span>
                    <span className="text-xs font-normal text-muted-foreground line-clamp-1">
                      {pos.description}
                    </span>
                  </button>

                  {/* Ações à direita */}
                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onGenerateLink?.(pos)}
                      className="h-7 gap-1.5 rounded-lg border-border px-2.5 text-[11px] font-semibold text-muted-foreground hover:text-primary hover:border-primary/40 cursor-pointer"
                      title={`Gerar link de convite para ${pos.title}`}
                    >
                      <Link2 className="size-3" />
                      <span>Gerar Link</span>
                    </Button>
                    {isSelected && (
                      <UserCheck className="size-4 text-primary shrink-0" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between bg-card px-3.5 py-2.5 rounded-xl border border-border">
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-foreground">
              {selectedRole}
            </span>
            <span className="text-xs text-muted-foreground">
              {selectedPositionObj?.description ?? "Função na loja"}
            </span>
          </div>
          <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-lg">
            Atribuído
          </span>
        </div>
      )}
    </div>
  );
}
