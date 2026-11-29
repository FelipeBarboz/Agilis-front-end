type FavoriteLike = { id: string; serviceId?: string };

function matches(item: FavoriteLike, serviceId: string): boolean {
  return item.id === serviceId || item.serviceId === serviceId;
}

export function withoutFavorite<T extends FavoriteLike>(
  items: readonly T[],
  serviceId: string
): T[] {
  return items.filter((item) => !matches(item, serviceId));
}

/** Reinsere o item na posição original quando a remoção no backend falha. */
export function restoreFavorite<T extends FavoriteLike>(
  current: readonly T[],
  previous: readonly T[],
  serviceId: string
): T[] {
  if (current.some((item) => matches(item, serviceId))) return [...current];

  const original = previous.find((item) => matches(item, serviceId));
  if (!original) return [...current];

  const index = previous.findIndex((item) => matches(item, serviceId));
  const next = [...current];
  next.splice(Math.min(index, next.length), 0, original);
  return next;
}
