"use client";

import { useState, useRef, useEffect, useCallback, Suspense } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-context";
import {
  getMyStores,
  getStoreUnits,
  getAuthenticatedUserId,
  type MyStore,
  type StoreUnitResponse,
} from "@/lib/services/stores-service";
import {
  createService,
  updateServiceThumbnail,
  addServiceImage,
  setServicePriceTiers,
  setServiceCoverageAreas,
  type CreateServicePayload,
  type ServicePriceTierInput,
  type ServiceCoverageAreaInput,
} from "@/lib/services/services-service";
import { AddServiceHeader } from "./_components/add-service-header";
import { ServiceStoreUnitCard } from "./_components/service-store-unit-card";
import { ServiceMainPhoto } from "./_components/service-main-photo";
import { ServiceInfoCard } from "./_components/service-info-card";
import {
  ServicePricingCard,
  type PriceType,
} from "./_components/service-pricing-card";
import { ServicePriceTiersCard } from "./_components/service-price-tiers-card";
import { ServiceCoverageAreasCard } from "./_components/service-coverage-areas-card";
import { ServiceAdditionalPhotos } from "./_components/service-additional-photos";
import { ServiceFormActions } from "./_components/service-form-actions";
import {
  durationMinutesForSubmit,
  parseDurationMinutes,
} from "./_lib/duration";

function parsePriceToNumber(priceStr: string): number {
  if (!priceStr) return 0;
  const digits = priceStr.replace(/\D/g, "");
  if (!digits) return 0;
  return Number(digits) / 100;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Falha ao ler arquivo"));
      }
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error("Falha ao ler arquivo"));
    reader.readAsDataURL(file);
  });
}

function AddServiceForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, supabaseUser } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const additionalFilesRef = useRef<HTMLInputElement>(null);

  // Lojas e Unidades
  const [stores, setStores] = useState<MyStore[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<string>("");
  const [units, setUnits] = useState<StoreUnitResponse[]>([]);
  const [selectedUnitId, setSelectedUnitId] = useState<string>("");
  const [isLoadingStores, setIsLoadingStores] = useState(true);
  const [isLoadingUnits, setIsLoadingUnits] = useState(false);

  // Estados do formulário
  const [name, setName] = useState("");
  const [category, setCategory] = useState("LIMPEZA");
  const [description, setDescription] = useState("");
  const [priceType, setPriceType] = useState<PriceType>("FIXED");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");

  // Fotos
  const [mainPhotoPreview, setMainPhotoPreview] = useState<string | null>(null);
  const [additionalPhotos, setAdditionalPhotos] = useState<string[]>([]);

  // Faixas de preço e áreas de cobertura
  const [priceTiers, setPriceTiers] = useState<ServicePriceTierInput[]>([]);
  const [coverageAreas, setCoverageAreas] = useState<ServiceCoverageAreaInput[]>([]);

  // Feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Warnings visuais (não bloqueiam envio, exceto onde obrigatório)
  const [showPhotoWarn, setShowPhotoWarn] = useState(false);
  const [showPriceError, setShowPriceError] = useState(false);
  const [showTierError, setShowTierError] = useState(false);
  const [showDurationWarn, setShowDurationWarn] = useState(false);
  const [showNameWarn, setShowNameWarn] = useState(false);

  // Carrega lojas do usuário
  useEffect(() => {
    let isMounted = true;

    async function loadStores() {
      try {
        setIsLoadingStores(true);
        const myStores = await getMyStores();
        if (!isMounted) return;

        setStores(myStores);

        const queryStoreId = searchParams.get("storeId");
        const storedStoreId =
          (typeof window !== "undefined" &&
            (localStorage.getItem("current_store_id") ||
              sessionStorage.getItem("form_storeId"))) ||
          "";

        // Determina qual loja selecionar
        let targetStoreId = "";
        if (queryStoreId && myStores.some((s) => s.storeId === queryStoreId)) {
          targetStoreId = queryStoreId;
        } else if (storedStoreId && myStores.some((s) => s.storeId === storedStoreId)) {
          targetStoreId = storedStoreId;
        } else if (myStores.length > 0 && myStores[0]) {
          targetStoreId = myStores[0].storeId;
        } else if (storedStoreId) {
          targetStoreId = storedStoreId;
        }

        setSelectedStoreId(targetStoreId);
        if (targetStoreId && typeof window !== "undefined") {
          localStorage.setItem("current_store_id", targetStoreId);
        }
      } catch (err) {
        console.warn("[AddService] Erro ao carregar lojas:", err);
      } finally {
        if (isMounted) setIsLoadingStores(false);
      }
    }

    void loadStores();

    return () => {
      isMounted = false;
    };
  }, [searchParams]);

  // Carrega unidades da loja selecionada
  const loadUnits = useCallback(async (storeId: string) => {
    if (!storeId) {
      setUnits([]);
      setSelectedUnitId("");
      return;
    }

    try {
      setIsLoadingUnits(true);
      const storeUnits = await getStoreUnits(storeId);
      setUnits(storeUnits);

      const queryUnitId = searchParams.get("unitId");
      if (
        queryUnitId &&
        storeUnits.some((u) => (u.unitId || u.id) === queryUnitId)
      ) {
        setSelectedUnitId(queryUnitId);
      } else if (storeUnits.length > 0 && storeUnits[0]) {
        setSelectedUnitId(storeUnits[0].unitId || storeUnits[0].id || "");
      } else {
        setSelectedUnitId("");
      }
    } catch (err) {
      console.warn("[AddService] Erro ao carregar unidades:", err);
      setUnits([]);
      setSelectedUnitId("");
    } finally {
      setIsLoadingUnits(false);
    }
  }, [searchParams]);

  useEffect(() => {
    if (selectedStoreId) {
      void loadUnits(selectedStoreId);
    }
  }, [selectedStoreId, loadUnits]);

  const handleStoreChange = (newStoreId: string) => {
    setSelectedStoreId(newStoreId);
    if (typeof window !== "undefined") {
      localStorage.setItem("current_store_id", newStoreId);
    }
  };

  const handleMainPhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setShowPhotoWarn(false);
      try {
        const dataUrl = await readFileAsDataUrl(file);
        setMainPhotoPreview(dataUrl);
      } catch {
        const url = URL.createObjectURL(file);
        setMainPhotoPreview(url);
      }
    }
  };

  const handleRemoveMainPhoto = () => {
    setMainPhotoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleAdditionalPhotosChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remainingSlots = 5 - additionalPhotos.length;
    const filesToAdd = Array.from(files).slice(0, remainingSlots);

    const newPreviews = await Promise.all(
      filesToAdd.map(async (file) => {
        try {
          return await readFileAsDataUrl(file);
        } catch {
          return URL.createObjectURL(file);
        }
      })
    );

    setAdditionalPhotos((prev) => [...prev, ...newPreviews]);
    if (additionalFilesRef.current) {
      additionalFilesRef.current.value = "";
    }
  };

  const handleRemoveAdditionalPhoto = (index: number) => {
    setAdditionalPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const missingPhoto = !mainPhotoPreview;
    const missingName = !name.trim();
    const numericPrice = parsePriceToNumber(price);
    const missingPrice = numericPrice <= 0;
    const hasInvalidTier = priceTiers.some(
      (t) => !t.name.trim() || Number(t.price) <= 0
    );
    const durationMinutes = durationMinutesForSubmit(duration);
    const missingDuration = durationMinutes === null;

    if (
      missingPhoto ||
      missingName ||
      missingPrice ||
      hasInvalidTier ||
      missingDuration
    ) {
      if (missingPhoto) setShowPhotoWarn(true);
      if (missingName) setShowNameWarn(true);
      if (missingPrice) setShowPriceError(true);
      if (hasInvalidTier) setShowTierError(true);
      if (missingDuration) setShowDurationWarn(true);
      return;
    }

    if (!selectedStoreId) {
      setErrorMessage("Nenhuma loja selecionada. Cadastre ou selecione uma loja primeiro.");
      return;
    }

    try {
      setIsSubmitting(true);

      // Obtém requesterId
      let requesterId = user?.id || supabaseUser?.id || "";
      if (!requesterId) {
        requesterId = await getAuthenticatedUserId();
      }

      // unitId: usa a unidade selecionada ou a primeira disponível.
      // Nunca usa o storeId como fallback (causaria erro 500 no backend por FK inválida).
      const effectiveUnitId =
        selectedUnitId ||
        units[0]?.unitId ||
        units[0]?.id ||
        null;

      const payload: CreateServicePayload = {
        requesterId: requesterId || selectedStoreId,
        storeId: selectedStoreId,
        unitId: effectiveUnitId,
        title: name.trim(),
        description: description.trim(),
        price: numericPrice,
        priceType,
        durationMinutes,
        category: category.trim().toUpperCase(),
      };

      const created = await createService(selectedStoreId, payload);
      // O backend retorna serviceId (CreateServiceOutput), não id
      const newServiceId = (
        (created as unknown as { serviceId?: string })?.serviceId ||
        created?.id ||
        ""
      ).trim();

      // Envia foto principal (thumbnail) se houver
      if (mainPhotoPreview && newServiceId) {
        try {
          await updateServiceThumbnail(selectedStoreId, newServiceId, {
            requesterId: requesterId || selectedStoreId,
            serviceId: newServiceId,
            url: mainPhotoPreview.trim(),
          });
        } catch (thumbErr) {
          console.warn("[AddService] Erro ao enviar foto principal (thumbnail):", thumbErr);
        }
      }

      // Envia fotos adicionais (images) se houver
      if (additionalPhotos.length > 0 && newServiceId) {
        for (const photoUrl of additionalPhotos) {
          if (photoUrl && photoUrl.trim()) {
            try {
              await addServiceImage(selectedStoreId, newServiceId, {
                requesterId: requesterId || selectedStoreId,
                serviceId: newServiceId,
                url: photoUrl.trim(),
              });
            } catch (imgErr) {
              console.warn("[AddService] Erro ao enviar foto adicional:", imgErr);
            }
          }
        }
      }

      // Envia faixas de preço se houver
      const validTiers = priceTiers.filter((t) => t.name.trim().length > 0 && t.price > 0);
      if (validTiers.length > 0 && newServiceId) {
        try {
          await setServicePriceTiers(newServiceId, validTiers);
        } catch (tierErr) {
          console.warn("[AddService] Erro ao salvar faixas de preço:", tierErr);
        }
      }

      // Envia áreas de cobertura se houver
      if (coverageAreas.length > 0 && newServiceId) {
        try {
          await setServiceCoverageAreas(newServiceId, coverageAreas);
        } catch (areaErr) {
          console.warn("[AddService] Erro ao salvar áreas de cobertura:", areaErr);
        }
      }

      setSuccess(true);
      setTimeout(() => {
        router.push(`/store/store-profile?storeId=${encodeURIComponent(selectedStoreId)}`);
      }, 1500);
    } catch (err: unknown) {
      console.error("[AddService] Erro ao cadastrar serviço:", err);
      const msg =
        err instanceof Error
          ? err.message
          : "Ocorreu um erro ao cadastrar o serviço. Tente novamente.";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex flex-1 flex-col bg-muted pb-20">
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pt-14 pb-8 sm:px-6 lg:px-8">
        <AddServiceHeader onBack={() => router.back()} />

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <ServiceStoreUnitCard
            stores={stores}
            selectedStoreId={selectedStoreId}
            onStoreChange={handleStoreChange}
            units={units}
            selectedUnitId={selectedUnitId}
            onUnitChange={setSelectedUnitId}
            isLoadingStores={isLoadingStores}
            isLoadingUnits={isLoadingUnits}
          />

          <ServiceMainPhoto
            inputRef={fileInputRef}
            preview={mainPhotoPreview}
            onChange={handleMainPhotoChange}
            onRemove={handleRemoveMainPhoto}
            photoError={showPhotoWarn}
          />

          <ServiceInfoCard
            name={name}
            description={description}
            category={category}
            onNameChange={(val) => {
              setName(val);
              if (val.trim()) setShowNameWarn(false);
            }}
            onDescriptionChange={setDescription}
            onCategoryChange={setCategory}
            nameError={showNameWarn}
          />

          <ServicePricingCard
            priceType={priceType}
            duration={duration}
            onPriceTypeChange={(type) => {
              setPriceType(type);
              setShowPriceError(false);
            }}
            onDurationChange={(val) => {
              setDuration(val);
              setShowDurationWarn(false);
            }}
            durationError={showDurationWarn}
          />

          <ServicePriceTiersCard
            priceType={priceType}
            price={price}
            tiers={priceTiers}
            onPriceChange={(val) => {
              setPrice(val);
              setShowPriceError(false);
            }}
            onChange={(nextTiers) => {
              setPriceTiers(nextTiers);
              setShowTierError(false);
            }}
            priceError={showPriceError}
            tierError={showTierError}
          />

          <ServiceCoverageAreasCard
            areas={coverageAreas}
            onChange={setCoverageAreas}
          />

          <ServiceAdditionalPhotos
            photos={additionalPhotos}
            maxPhotos={5}
            inputRef={additionalFilesRef}
            onAddPhotos={handleAdditionalPhotosChange}
            onRemovePhoto={handleRemoveAdditionalPhoto}
          />

          <ServiceFormActions
            isSubmitting={isSubmitting}
            submittingLabel="Publicando serviço e imagens..."
            success={success}
            warningMessage={(() => {
              const missing: string[] = [];
              if (!mainPhotoPreview) missing.push("Imagem de capa");
              if (!name.trim()) missing.push("Nome do serviço");
              if (parsePriceToNumber(price) <= 0) {
                missing.push(
                  priceType === "QUOTE" ? "Valor de referência" : "Valor do serviço"
                );
              }
              if (parseDurationMinutes(duration) <= 0)
                missing.push("Duração estimada");
              if (priceTiers.some((t) => !t.name.trim() || Number(t.price) <= 0)) {
                missing.push("Pacote com nome ou preço inválido (deve ser maior que R$ 0,00)");
              }
              if (missing.length === 0) return null;
              return `Informações essenciais pendentes: ${missing.join(", ")}.`;
            })()}
            errorMessage={errorMessage}
            onCancel={() => router.back()}
          />
        </form>
      </main>
    </div>
  );
}

export default function AddServicePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] flex-1 items-center justify-center p-6">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary border-t-transparent" />
            <p className="text-sm font-medium text-muted-foreground">
              Carregando formulário...
            </p>
          </div>
        </div>
      }
    >
      <AddServiceForm />
    </Suspense>
  );
}
