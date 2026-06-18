import { useCallback, useEffect, useState } from 'react';

export interface PortalSession {
  crmUserId: string;
  appUserId: string;
  email: string;
  token: string;
  expiresAt: string;
}

// Module-level in-memory store, keyed by CRM user id. Survives re-renders
// and route changes within the same worker, but is lost on full page reload.
//
// We cannot use `CoreApiClient` (or any other API client) here because the
// Twenty front-component sandbox does not allow bare module specifiers like
// `twenty-client-sdk/core`. When the user provides the real external API
// endpoints, the authCall logic function will be wired to read/write the
// PortalSession Twenty record — but that happens server-side, not from this
// front component.
const store: Map<string, PortalSession> = new Map();

const listeners: Set<() => void> = new Set();

const notify = () => {
  for (const l of listeners) l();
};

interface UsePortalSession {
  session: PortalSession | null;
  save: (input: Omit<PortalSession, never>) => PortalSession;
  clear: () => void;
}

export const usePortalSession = (
  currentCrmUserId: string | null,
): UsePortalSession => {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const l = () => setTick((t) => t + 1);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);

  // tick is read so React re-renders when the store changes; suppress the
  // unused-variable warning.
  void tick;

  const session =
    currentCrmUserId !== null ? store.get(currentCrmUserId) ?? null : null;

  const save = useCallback(
    (input: Omit<PortalSession, never>): PortalSession => {
      const record: PortalSession = { ...input };
      store.set(input.crmUserId, record);
      notify();
      return record;
    },
    [],
  );

  const clear = useCallback(() => {
    if (currentCrmUserId !== null) {
      store.delete(currentCrmUserId);
      notify();
    }
  }, [currentCrmUserId]);

  return { session, save, clear };
};
