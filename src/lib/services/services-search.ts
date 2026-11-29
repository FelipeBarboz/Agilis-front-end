export interface ServicesSearchResult<T> {
  items: T[];
  totalElements: number;
  totalPages: number;
}

/**
 * Busca e normaliza a resposta de /services/search.
 * Erros de rede/API são propagados para a UI mostrar falha, não "sem resultados".
 */
export async function requestServicesSearch<T>(
  endpoint: string,
  request: (endpoint: string) => Promise<unknown>,
  limit: number
): Promise<ServicesSearchResult<T>> {
  const response = await request(endpoint);

  if (response && typeof response === "object" && Array.isArray((response as { items?: unknown }).items)) {
    const page = response as ServicesSearchResult<T>;
    return {
      items: page.items,
      totalElements: page.totalElements ?? page.items.length,
      totalPages: page.totalPages ?? 0,
    };
  }

  if (Array.isArray(response)) {
    return {
      items: response as T[],
      totalElements: response.length,
      totalPages: Math.ceil(response.length / limit),
    };
  }

  return { items: [], totalElements: 0, totalPages: 0 };
}
