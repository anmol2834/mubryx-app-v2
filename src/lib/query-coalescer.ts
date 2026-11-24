/**
 * Invalidation coalescer for TanStack Query (keep identical in both apps).
 *
 * Realtime events fan out to many listeners (global provider, screen hooks,
 * resync, focus) that each call `invalidateQueries` for the same data within a
 * few milliseconds. By default every call aborts the in-flight request and
 * starts a new one, so one booking event produced 4–6 identical HTTP calls.
 *
 * This wrapper batches invalidations over a short window and flushes each
 * distinct target ONCE:
 *  - identical filters are merged,
 *  - a broader key (['jobDetails']) absorbs narrower ones (['jobDetails', id])
 *    with the same refetchType,
 *  - the single refetch always starts AFTER the last event of the burst, so it
 *    reads the newest server state (no lost updates).
 * Calls with a `predicate` or non-standard filters pass through unchanged.
 */
import type { QueryClient } from '@tanstack/react-query';

const INSTALLED = Symbol.for('mubryx.invalidationCoalescer');

type Pending = {
  filters: any;
  options: any;
  queryKey: readonly unknown[] | null;
  refetchType: string;
  exact: boolean;
  resolvers: Array<() => void>;
};

function isPrefix(prefix: readonly unknown[], key: readonly unknown[]) {
  if (prefix.length > key.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (JSON.stringify(prefix[i]) !== JSON.stringify(key[i])) return false;
  }
  return true;
}

export function installInvalidationCoalescer(queryClient: QueryClient, windowMs = 250) {
  const qc = queryClient as any;
  if (qc[INSTALLED]) return;
  qc[INSTALLED] = true;

  const original = queryClient.invalidateQueries.bind(queryClient);
  const pending = new Map<string, Pending>();
  let timer: ReturnType<typeof setTimeout> | null = null;

  const flush = () => {
    timer = null;
    const batch = Array.from(pending.values());
    pending.clear();

    // Broad keys first so they can absorb narrower ones.
    batch.sort((a, b) => (a.queryKey?.length ?? 0) - (b.queryKey?.length ?? 0));
    const kept: Pending[] = [];
    for (const item of batch) {
      const coveredBy = kept.find(
        (k) =>
          !k.exact &&
          k.refetchType === item.refetchType &&
          (k.queryKey === null || (item.queryKey !== null && isPrefix(k.queryKey, item.queryKey))),
      );
      if (coveredBy) {
        coveredBy.resolvers.push(...item.resolvers);
      } else {
        kept.push(item);
      }
    }

    kept.forEach((item) => {
      Promise.resolve(original(item.filters, item.options))
        .catch(() => undefined)
        .finally(() => item.resolvers.forEach((r) => r()));
    });
  };

  qc.invalidateQueries = (filters?: any, options?: any) => {
    const simple =
      filters === undefined ||
      (typeof filters === 'object' && filters !== null && !filters.predicate && !filters.type && !filters.stale);
    if (!simple || (options && options.cancelRefetch === false)) {
      return original(filters, options);
    }

    const queryKey: readonly unknown[] | null = Array.isArray(filters?.queryKey) ? filters.queryKey : null;
    const refetchType = filters?.refetchType ?? 'active';
    const exact = Boolean(filters?.exact);
    const id = JSON.stringify([queryKey, refetchType, exact]);

    return new Promise<void>((resolve) => {
      const existing = pending.get(id);
      if (existing) {
        existing.resolvers.push(resolve);
      } else {
        pending.set(id, { filters, options, queryKey, refetchType, exact, resolvers: [resolve] });
      }
      if (!timer) timer = setTimeout(flush, windowMs);
    });
  };
}
