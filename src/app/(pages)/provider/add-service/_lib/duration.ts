export const DURATION_OPTIONS = [
  { value: "30", label: "30 minutos" },
  { value: "60", label: "1 hora" },
  { value: "90", label: "1 hora e 30 minutos" },
  { value: "120", label: "2 horas" },
  { value: "180", label: "3 horas" },
  { value: "240", label: "4 horas" },
  { value: "480", label: "Diária (8 horas)" },
] as const;

export function parseDurationMinutes(duration: string): number {
  const minutes = Number(duration);
  return Number.isInteger(minutes) && minutes > 0 ? minutes : 0;
}

export function durationMinutesForSubmit(duration: string): number | null {
  const minutes = parseDurationMinutes(duration);
  return minutes > 0 ? minutes : null;
}
