"use client";

import { DollarSign, Layers, Plus, Trash2, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { ServicePriceTierInput } from "@/lib/services/services-service";
import type { PriceType } from "./service-pricing-card";

interface ServicePriceTiersCardProps {
  priceType: PriceType;
  price: string;
  tiers: ServicePriceTierInput[];
  onPriceChange: (value: string) => void;
  onChange: (tiers: ServicePriceTierInput[]) => void;
  priceError?: boolean;
  tierError?: boolean;
}

function formatPriceBRL(val: string): string {
  const digits = val.replace(/\D/g, "");
  if (!digits) return "";
  const numberValue = Number(digits) / 100;
  return numberValue.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function ServicePriceTiersCard({
  priceType,
  price,
  tiers,
  onPriceChange,
  onChange,
  priceError,
  tierError,
}: ServicePriceTiersCardProps) {
  const isQuote = priceType === "QUOTE";

  const handlePriceInput = (val: string) => {
    onPriceChange(formatPriceBRL(val));
  };

  const handleAddTier = () => {
    onChange([...tiers, { name: "", description: "", price: 0 }]);
  };

  const handleRemoveTier = (index: number) => {
    onChange(tiers.filter((_, i) => i !== index));
  };

  const handleUpdateTier = (
    index: number,
    field: keyof ServicePriceTierInput,
    value: string | number
  ) => {
    onChange(
      tiers.map((tier, i) => (i === index ? { ...tier, [field]: value } : tier))
    );
  };

  const priceLabel = isQuote ? "Valor de referência" : "Valor do serviço";
  const pricePlaceholder = isQuote
    ? "R$ 0,00 (valor mínimo estimado)"
    : "R$ 0,00";

  return (
    <div className="flex flex-col gap-5 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <DollarSign className="size-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground">Faixas de Preço</h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Informe o valor do serviço e, se quiser, crie pacotes adicionais
          </p>
        </div>
      </div>

      {/* Aviso especial para "A combinar" */}
      {isQuote && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 dark:border-amber-800/60 dark:bg-amber-950/30 p-3.5">
          <Info className="size-4 shrink-0 text-amber-600 mt-0.5" />
          <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
            Para o tipo <strong>A combinar</strong>, é obrigatório informar um{" "}
            <strong>valor de referência</strong>. Isso ajuda o cliente a ter uma
            noção do investimento antes de solicitar o orçamento.
          </p>
        </div>
      )}

      {/* Campo de Valor Principal */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="price" className="text-xs font-bold text-foreground">
          {priceLabel} <span className="text-primary">*</span>
        </label>
        <Input
          id="price"
          value={price}
          onChange={(e) => handlePriceInput(e.target.value)}
          placeholder={pricePlaceholder}
          className={`h-11 rounded-xl ${
            priceError
              ? "border-red-400 focus:border-red-400 focus:ring-red-400/20"
              : ""
          }`}
        />
        {priceError && (
          <p className="text-[11px] text-red-500 font-medium">
            {isQuote
              ? "⚠ O valor de referência deve ser maior que R$ 0,00 para serviços A combinar."
              : "⚠ Informe um valor maior que R$ 0,00 para o serviço."}
          </p>
        )}
        {!priceError && isQuote && price && (
          <p className="text-[11px] text-muted-foreground">
            Este valor será exibido como &quot;a partir de&quot; na listagem.
          </p>
        )}
        {!priceError && !isQuote && price && (
          <p className="text-[11px] text-muted-foreground">
            Valor cobrado pelo serviço completo.
          </p>
        )}
      </div>

      {/* Divisor para Faixas */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <div className="flex items-center gap-2">
          <Layers className="size-4 text-muted-foreground" />
          <span className="text-sm font-semibold text-foreground">
            Pacotes adicionais
          </span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            Opcional
          </span>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddTier}
          className="rounded-xl gap-1.5"
        >
          <Plus className="size-4" />
          Adicionar pacote
        </Button>
      </div>

      {tiers.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
          Nenhum pacote adicionado. O valor base acima será utilizado.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {tiers.map((tier, index) => (
            <div
              key={index}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/20 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-foreground">
                  Pacote #{index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveTier(index)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                  Remover
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-foreground">
                    Nome do pacote <span className="text-primary">*</span>
                  </label>
                  <Input
                    value={tier.name}
                    onChange={(e) =>
                      handleUpdateTier(index, "name", e.target.value)
                    }
                    placeholder="Ex: Básico, Completo..."
                    className={`h-10 rounded-xl ${
                      tierError && !tier.name.trim()
                        ? "border-amber-400 focus:border-amber-400 focus:ring-amber-400/20"
                        : ""
                    }`}
                  />
                  {tierError && !tier.name.trim() && (
                    <p className="text-[11px] text-amber-600 font-medium">
                      ⚠ Informe o nome do pacote.
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-foreground">
                    Preço (R$) <span className="text-primary">*</span>
                  </label>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={tier.price || ""}
                    onChange={(e) =>
                      handleUpdateTier(
                        index,
                        "price",
                        parseFloat(e.target.value) || 0
                      )
                    }
                    placeholder="0,00"
                    className={`h-10 rounded-xl ${
                      tierError && Number(tier.price) <= 0
                        ? "border-red-400 focus:border-red-400 focus:ring-red-400/20"
                        : ""
                    }`}
                  />
                  {tierError && Number(tier.price) <= 0 && (
                    <p className="text-[11px] text-red-500 font-medium">
                      ⚠ O preço do pacote deve ser maior que R$ 0,00.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-foreground">
                  Descrição
                </label>
                <Input
                  value={tier.description}
                  onChange={(e) =>
                    handleUpdateTier(index, "description", e.target.value)
                  }
                  placeholder="Ex: Atendimento padrão até 2 horas"
                  className="h-10 rounded-xl"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
