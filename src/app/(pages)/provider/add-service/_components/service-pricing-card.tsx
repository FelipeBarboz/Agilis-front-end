import { ChevronDown, Clock } from "lucide-react";

export type PriceType = "FIXED" | "HOURLY" | "QUOTE";

export const PRICE_TYPE_LABELS: Record<PriceType, string> = {
  FIXED: "Preço fixo",
  HOURLY: "Por hora",
  QUOTE: "A combinar",
};

export const PRICE_TYPE_DESCRIPTIONS: Record<PriceType, string> = {
  FIXED: "Valor único independente do tempo gasto",
  HOURLY: "Cobrado pelo número de horas trabalhadas",
  QUOTE: "O cliente solicita e você envia um orçamento",
};

interface ServicePricingCardProps {
  priceType: PriceType;
  duration: string;
  onPriceTypeChange: (type: PriceType) => void;
  onDurationChange: (value: string) => void;
  durationError?: boolean;
}

export function ServicePricingCard({
  priceType,
  duration,
  onPriceTypeChange,
  onDurationChange,
  durationError,
}: ServicePricingCardProps) {
  return (
    <div className="flex flex-col gap-6 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Clock className="size-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground">
            Tipo de Preço e Duração
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Defina como o serviço é cobrado e o tempo médio estimado
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {/* Tipo de Preço */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="priceType" className="text-xs font-bold text-foreground">
            Tipo de preço <span className="text-primary">*</span>
          </label>
          <div className="relative">
            <select
              id="priceType"
              value={priceType}
              onChange={(e) => onPriceTypeChange(e.target.value as PriceType)}
              className="h-11 w-full appearance-none rounded-xl border border-input bg-background px-3.5 pr-10 text-sm text-foreground shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
            >
              {(Object.entries(PRICE_TYPE_LABELS) as [PriceType, string][]).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                )
              )}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          </div>
          <p className="text-[11px] text-muted-foreground">
            {PRICE_TYPE_DESCRIPTIONS[priceType]}
          </p>
        </div>

        {/* Duração Estimada */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="duration" className="text-xs font-bold text-foreground">
            Duração estimada <span className="text-primary">*</span>
          </label>
          <div className="relative">
            <select
              id="duration"
              value={duration}
              onChange={(e) => onDurationChange(e.target.value)}
              className={`h-11 w-full appearance-none rounded-xl border bg-background px-3.5 pr-10 text-sm text-foreground shadow-xs focus:outline-none focus:ring-2 transition-all cursor-pointer ${
                durationError
                  ? "border-amber-400 focus:border-amber-400 focus:ring-amber-400/20"
                  : "border-input focus:border-primary focus:ring-primary/20"
              }`}
            >
              <option value="">Selecione uma duração</option>
              <option value="30">30 minutos</option>
              <option value="60">1 hora</option>
              <option value="90">1 hora e 30 minutos</option>
              <option value="120">2 horas</option>
              <option value="180">3 horas</option>
              <option value="240">4 horas</option>
              <option value="480">Diária (8 horas)</option>
              <option value="custom">A combinar / Personalizada</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          </div>
          {durationError && (
            <p className="text-[11px] text-amber-600 font-medium">
              ⚠ Recomendado informar uma duração estimada para o cliente.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
