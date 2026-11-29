export function defaultRefundReason(
  isCompleted: boolean,
  cancellationReasons: readonly string[],
  completedReasons: readonly string[]
): string {
  return (isCompleted ? completedReasons : cancellationReasons)[0] ?? "";
}
