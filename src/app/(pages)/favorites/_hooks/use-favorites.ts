"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  fetchFavorites,
  removeFavorite,
} from "@/lib/services/favorites-service";
import type { FavoriteService } from "@/types/favorite-service";
import {
  restoreFavorite,
  withoutFavorite,
} from "@/lib/favorites/optimistic";
import { shouldKeepFavoriteRemovedOnError } from "@/lib/favorites/removed-favorites";

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteService[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadFavorites = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchFavorites();
      setFavorites(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro desconhecido";
      // Usa warn (string pura) para não disparar o overlay do Turbopack
      console.warn(`[Favorites] Falha ao carregar favoritos: ${msg}`);
      setError(`Não foi possível carregar seus favoritos. Tente novamente mais tarde.`);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFavorites();
  }, [loadFavorites]);

  const favoritesRef = useRef<FavoriteService[]>(favorites);
  useEffect(() => {
    favoritesRef.current = favorites;
  }, [favorites]);

  const handleToggleFavorite = useCallback(async (serviceId: string) => {
    if (!serviceId.trim()) return;

    const previous = favoritesRef.current;
    setError(null);
    setFavorites((current) => withoutFavorite(current, serviceId));

    try {
      await removeFavorite(serviceId);
    } catch (err) {
      if (shouldKeepFavoriteRemovedOnError(err)) {
        // DELETE 500: o backend não apagou; a supressão local evita o retorno no GET.
        console.warn("[Favorites] DELETE falhou; mantendo remoção local:", err);
        return;
      }
      setFavorites((current) => restoreFavorite(current, previous, serviceId));
      console.warn("[Favorites] Falha ao remover favorito:", err);
      setError(
        "Não foi possível remover o serviço dos favoritos. Tente novamente."
      );
      return;
    }

    // Reconcilia com a resposta real do backend (invalida o cache em memória).
    try {
      const fresh = await fetchFavorites();
      setFavorites(fresh);
    } catch {
      // A remoção já persistiu: mantém a lista otimista sem inventar erro.
    }
  }, []);

  return {
    favorites,
    isLoading,
    error,
    clearError: () => setError(null),
    refetch: loadFavorites,
    onToggleFavorite: handleToggleFavorite,
  };
}
