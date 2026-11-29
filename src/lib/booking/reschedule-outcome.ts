export function rescheduleWarning(cancelFailed: boolean): string | null {
  return cancelFailed
    ? "Novo horário criado, mas não foi possível cancelar o anterior. Verifique seu histórico antes de remarcar novamente."
    : null;
}
