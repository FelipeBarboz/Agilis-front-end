export type CleanupAction = "cancel" | "refund" | "skip";

export interface CleanupFailure {
  bookingId: string;
  action: CleanupAction;
}

/** Concluídos são reembolsados; demais agendamentos ativos são cancelados. */
export function cleanupActionForStatus(status: string): CleanupAction {
  const s = (status ?? "").toUpperCase();
  if (s.includes("CANCEL")) return "skip";
  if (s.includes("COMPLET") || s.includes("CONCLU")) return "refund";
  return "cancel";
}

export function serviceDeletionError(status: number | null): string {
  if (status !== null && status >= 500) {
    return "Não foi possível excluir o serviço. Verifique os agendamentos vinculados e tente novamente.";
  }
  return "Não foi possível excluir o serviço. Tente novamente.";
}

/** Só afirma sucesso quando nenhuma operação de limpeza falhou. */
export function serviceDeletionFailureMessage({
  failures,
  deleteFailed,
}: {
  failures: readonly CleanupFailure[];
  deleteFailed: boolean;
}): string | null {
  if (failures.length > 0) {
    const cancellations = failures.filter((f) => f.action === "cancel").length;
    const refunds = failures.filter((f) => f.action === "refund").length;
    const parts = [
      cancellations > 0 ? `${cancellations} cancelamento(s)` : null,
      refunds > 0 ? `${refunds} reembolso(s)` : null,
    ].filter(Boolean);
    return `Não foi possível concluir a limpeza dos agendamentos (${parts.join(" e ")}). O serviço não foi excluído.`;
  }

  if (deleteFailed) {
    return "Agendamentos tratados, mas não foi possível excluir o serviço. Tente novamente.";
  }

  return null;
}
