"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { fetchAddresses } from "@/lib/services/addresses-service";

interface UseAddressGuardResult {
  isLoading: boolean;
  hasAddress: boolean;
  addressCheckFailed: boolean;
}

/**
 * Hook que verifica se o usuário autenticado possui ao menos um endereço
 * cadastrado. Só faz a requisição quando o usuário está autenticado.
 */
export function useAddressGuard(): UseAddressGuardResult {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [hasAddress, setHasAddress] = useState(false);
  const [addressCheckFailed, setAddressCheckFailed] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      setIsLoading(false);
      setHasAddress(false);
      setAddressCheckFailed(false);
      return;
    }

    let cancelled = false;

    async function checkAddresses() {
      try {
        const addresses = await fetchAddresses();
        if (!cancelled) {
          setHasAddress(Array.isArray(addresses) && addresses.length > 0);
          setAddressCheckFailed(false);
        }
      } catch {
        // Falha de rede não significa ausência de endereço.
        if (!cancelled) setAddressCheckFailed(true);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void checkAddresses();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, authLoading]);

  return { isLoading, hasAddress, addressCheckFailed };
}
