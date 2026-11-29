export function shouldBlockSchedule({
  isAuthenticated,
  isLoading,
  hasAddress,
  addressCheckFailed,
}: {
  isAuthenticated: boolean;
  isLoading: boolean;
  hasAddress: boolean;
  addressCheckFailed: boolean;
}): boolean {
  return isAuthenticated && !isLoading && !hasAddress && !addressCheckFailed;
}

export function resolveScheduleSelection({
  dynamicSlots,
  availabilityFailed = false,
  fallbackTimes,
  selectedTime,
  addressText,
}: {
  dynamicSlots: readonly string[];
  availabilityFailed?: boolean;
  fallbackTimes: readonly string[];
  selectedTime: string;
  addressText: string;
}): { slots: string[]; selectedTime: string; error: string | null } {
  const slots =
    dynamicSlots.length > 0 && !availabilityFailed
      ? [...dynamicSlots]
      : [...fallbackTimes];
  const effectiveSelectedTime = slots.includes(selectedTime)
    ? selectedTime
    : slots[0] ?? "";

  if (!addressText.trim()) {
    return {
      slots,
      selectedTime: effectiveSelectedTime,
      error: "Cadastre um endereço para continuar.",
    };
  }

  return { slots, selectedTime: effectiveSelectedTime, error: null };
}
