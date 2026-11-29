"use client";

import { Suspense } from "react";
import { ServicesFilters } from "./_components/filters/services-filters";
import { ServicesResults } from "./_components/services-results";
import { useServicesFilter } from "./_hooks/use-services-filter";

function ServicesContent() {
  const {
    search,
    setSearch,
    category,
    setCategory,
    appliedFilters,
    setAppliedFilters,
    clearFilters,
    filteredServices,
    filteredStores,
    totalResults,
    isLoading,
    page,
    totalPages,
    setPage,
    error,
  } = useServicesFilter();

  return (
    <main className="flex flex-1 flex-col gap-4 bg-muted p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-6xl flex flex-col gap-4">
        <ServicesFilters
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={setCategory}
          appliedFilters={appliedFilters}
          onApplyFilters={setAppliedFilters}
          onClearFilters={clearFilters}
          totalResults={totalResults}
        />

        {error && !isLoading && (
          <div
            role="alert"
            className="flex flex-col items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setAppliedFilters({ ...appliedFilters })}
              className="rounded-md border border-destructive/40 px-3 py-1 font-medium hover:bg-destructive/10"
            >
              Tentar novamente
            </button>
          </div>
        )}

        <ServicesResults
          filterType={appliedFilters.type}
          services={filteredServices}
          stores={filteredStores}
          isLoading={isLoading}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>
    </main>
  );
}

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-muted p-6">
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary border-t-transparent" />
            <p className="text-sm text-muted-foreground">Carregando serviços...</p>
          </div>
        </main>
      }
    >
      <ServicesContent />
    </Suspense>
  );
}