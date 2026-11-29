"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { fetchAddresses } from "@/lib/services/addresses-service";

interface UseAddressGuardResult {
  isLoading: boolean;
  hasAddress: boolean;
}

/**
 * Hook que verifica se o usuário autenticado possui ao menos um endereço
 * cadastrado. Só faz a requisição quando o usuário está autenticado.
 */
export function useAddressGuard(): UseAddressGuardResult {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [hasAddress, setHasAddress] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      setIsLoading(false);
      setHasAddress(false);
      return;
    }

    let cancelled = false;

    async function checkAddresses() {
      try {
        const addresses = await fetchAddresses();
        if (!cancelled) {
          setHasAddress(Array.isArray(addresses) && addresses.length > 0);
        }
      } catch {
        if (!cancelled) setHasAddress(false);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void checkAddresses();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, authLoading]);

  return { isLoading, hasAddress };
}
