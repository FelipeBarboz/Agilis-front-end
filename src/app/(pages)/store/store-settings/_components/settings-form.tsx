"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { SettingsIdentityCard } from "./settings-identity-card";
import { SettingsPresenceCard } from "./settings-presence-card";
import { SettingsChannelsCard } from "./settings-channels-card";
import { SettingsActions } from "./settings-actions";
import {
  getStoreById,
  getMyStores,
  getStoreUnits,
  updateStoreProfile,
  getAuthenticatedUserId,
  formatCnpj,
} from "@/lib/services/stores-service";
import { useAuth } from "@/lib/auth/auth-context";

function getSlugHandle(slug: string): string {
  return slug.replace(/[^a-z0-9]/gi, "").toLowerCase();
}

export function SettingsForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const storeIdParam = searchParams.get("storeId");
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentStoreId, setCurrentStoreId] = useState("");

  // Estados de identificação da loja
  const [storeName, setStoreName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [category, setCategory] = useState("");
  const [region, setRegion] = useState("");
  const [storeSlug, setStoreSlug] = useState("");
  const [description, setDescription] = useState("");

  // Logo da loja
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  // Redes Sociais e Canais de Contato
  const [whatsapp, setWhatsapp] = useState("");
  const [instagram, setInstagram] = useState("");
  const [facebook, setFacebook] = useState("");
  const [website, setWebsite] = useState("");

  // Estados de feedback
  const [copiedSlug, setCopiedSlug] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadStore() {
      let idToLoad = storeIdParam ?? "";
      if (!idToLoad && typeof window !== "undefined") {
        idToLoad = localStorage.getItem("current_store_id") ?? "";
      }
      if (!idToLoad) {
        try {
          const stores = await getMyStores();
          if (stores[0]?.storeId) {
            idToLoad = stores[0].storeId;
          }
        } catch {
          // Tratado abaixo
        }
      }

      if (!isMounted || !idToLoad) return;

      setCurrentStoreId(idToLoad);
      try {
        const [data, units] = await Promise.all([
          getStoreById(idToLoad),
          getStoreUnits(idToLoad).catch(() => []),
        ]);

        if (!isMounted) return;

        if (data) {
          if (data.storeName) {
            setStoreName(data.storeName);
            setCompanyName(data.storeName);
          }
          if (data.cnpj) setCnpj(formatCnpj(data.cnpj));
          if (data.slug) {
            setStoreSlug(data.slug);
            const handle = getSlugHandle(data.slug);
            if (handle) {
              setInstagram(handle);
              setFacebook(`${handle}oficial`);
              setWebsite(`www.${handle}.com.br`);
            }
          }
          if (data.profileImgUrl) setLogoPreview(data.profileImgUrl);
          if (data.description) setDescription(data.description);
        }

        const primaryUnit = units[0];
        if (primaryUnit) {
          const city = primaryUnit.city?.trim();
          const state = primaryUnit.state?.trim();
          if (city && state) {
            setRegion(`${city} - ${state}`);
          } else if (city) {
            setRegion(city);
          }
        }

        if (user?.phone) {
          setWhatsapp(user.phone);
        }
      } catch (err) {
        console.warn("[SettingsForm] Erro ao carregar dados da loja:", err);
      }
    }

    void loadStore();
    return () => {
      isMounted = false;
    };
  }, [storeIdParam, user?.phone]);

  // Upload de imagem do logo
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setLogoPreview(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setLogoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Copiar URL da loja
  const handleCopySlug = () => {
    void navigator.clipboard.writeText(
      `https://agilis.com.br/loja/${storeSlug}`
    );
    setCopiedSlug(true);
    setTimeout(() => setCopiedSlug(false), 2500);
  };

  // Salvar formulário via PUT /api/v1/stores/{storeId}
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    setSaveError(null);

    try {
      if (!currentStoreId) {
        setSaveError("Loja não identificada para salvar as alterações.");
        return;
      }

      const requesterId =
        user?.id ?? (await getAuthenticatedUserId()) ?? currentStoreId;
      await updateStoreProfile(currentStoreId, {
        requesterId,
        storeId: currentStoreId,
        storeName: storeName.trim(),
        description,
        slug: storeSlug.trim(),
        profileImgUrl: logoPreview ?? "",
      });

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      console.warn("[SettingsForm] Erro ao atualizar perfil da loja:", err);
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Não foi possível salvar as alterações da loja.";
      setSaveError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    router.push(
      currentStoreId
        ? `/store/store-profile?storeId=${encodeURIComponent(currentStoreId)}`
        : "/store/store-profile"
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Alerta de Sucesso Flutuante/Topo */}
      {saveSuccess && (
        <div className="flex items-center gap-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-sm text-emerald-700 dark:text-emerald-400 animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle2 className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div className="flex flex-col">
            <span className="font-bold">Alterações salvas com sucesso!</span>
            <span className="text-xs text-muted-foreground">
              As novas informações já estão atualizadas no perfil público da sua loja.
            </span>
          </div>
        </div>
      )}

      {saveError && (
        <div className="flex items-center gap-3 rounded-2xl bg-destructive/10 border border-destructive/30 p-4 text-sm text-destructive">
          <AlertCircle className="size-5 shrink-0" />
          <div className="flex flex-col">
            <span className="font-bold">Erro ao salvar alterações</span>
            <span className="text-xs opacity-90">{saveError}</span>
          </div>
        </div>
      )}

      {/* CARD 1: Identidade da Loja & Logotipo */}
      <SettingsIdentityCard
        storeName={storeName}
        onStoreNameChange={setStoreName}
        companyName={companyName}
        onCompanyNameChange={setCompanyName}
        cnpj={cnpj}
        onCnpjChange={setCnpj}
        category={category}
        onCategoryChange={setCategory}
        logoPreview={logoPreview}
        onLogoUpload={handleLogoUpload}
        onRemoveLogo={handleRemoveLogo}
        fileInputRef={fileInputRef}
      />

      {/* CARD 2: Região de Atendimento & Link da Loja */}
      <SettingsPresenceCard
        region={region}
        onRegionChange={setRegion}
        storeSlug={storeSlug}
        onStoreSlugChange={setStoreSlug}
        copiedSlug={copiedSlug}
        onCopySlug={handleCopySlug}
      />

      {/* CARD 3: Contatos & Redes Sociais */}
      <SettingsChannelsCard
        whatsapp={whatsapp}
        onWhatsappChange={setWhatsapp}
        instagram={instagram}
        onInstagramChange={setInstagram}
        facebook={facebook}
        onFacebookChange={setFacebook}
        website={website}
        onWebsiteChange={setWebsite}
      />


      {/* Botões de Ação */}
      <SettingsActions isSaving={isSaving} onCancel={handleCancel} />
    </form>
  );
}
