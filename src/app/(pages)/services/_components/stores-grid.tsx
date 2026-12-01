"use client";

import { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { StoreCard } from "./store-card";
import { type Store } from "@/lib/mocks/stores";

const STORES_PAGE_SIZE = 15;

interface StoresGridProps {
  stores: Store[];
  showEmptyState?: boolean;
  initialLimit?: number;
}

export function StoresGrid({
  stores,
  showEmptyState = true,
  initialLimit,
}: StoresGridProps) {
  const hasLimit = typeof initialLimit === "number" && initialLimit > 0;
  const baseLimit = hasLimit ? initialLimit : stores.length;

  const [visibleCount, setVisibleCount] = useState<number>(baseLimit);

  // Reseta a quantidade visível ao mudar a lista de lojas (ex: novos filtros)
  useEffect(() => {
    setVisibleCount(hasLimit ? initialLimit : stores.length);
  }, [stores, hasLimit, initialLimit]);

  if (stores.length === 0 && showEmptyState) {
    return (
      <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
        <p className="text-base font-medium text-foreground">
          Nenhuma loja encontrada
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Tente ajustar os filtros de localização ou categoria.
        </p>
      </div>
    );
  }

  const effectiveCount = hasLimit ? Math.min(visibleCount, stores.length) : stores.length;
  const visibleStores = stores.slice(0, effectiveCount);
  const remainingCount = stores.length - effectiveCount;
  const nextBatchCount = Math.min(STORES_PAGE_SIZE, remainingCount);
  const canCollapse = hasLimit && stores.length > baseLimit && remainingCount === 0;
  const showToggleButton = hasLimit && (remainingCount > 0 || canCollapse);

  const handleToggle = () => {
    if (remainingCount > 0) {
      setVisibleCount((prev) => Math.min(prev + STORES_PAGE_SIZE, stores.length));
    } else {
      setVisibleCount(baseLimit);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleStores.map((store, index) => (
          <StoreCard
            key={store.id ? `${store.id}-${index}` : `store-${index}`}
            store={store}
            index={index}
          />
        ))}
      </div>

      {showToggleButton && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={handleToggle}
            aria-expanded={remainingCount === 0}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted cursor-pointer"
          >
            <span>
              {remainingCount > 0
                ? `Ver mais lojas (+${nextBatchCount})`
                : "Mostrar menos lojas"}
            </span>
            <ChevronDown
              className={`size-4 text-muted-foreground transition-transform duration-200 ${
                remainingCount === 0 ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
      )}
    </div>
  );
}
