import { useCallback, useEffect, useState } from 'react';

import { CoreApiClient } from 'twenty-client-sdk/core';

export interface PortalSession {
  id: string;
  crmUserId: string;
  appUserId: string;
  email: string;
  token: string;
  expiresAt: string;
}

interface UsePortalSession {
  session: PortalSession | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  save: (input: Omit<PortalSession, 'id'>) => Promise<PortalSession>;
  clear: () => Promise<void>;
}

export const usePortalSession = (
  currentCrmUserId: string | null,
): UsePortalSession => {
  const [session, setSession] = useState<PortalSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!currentCrmUserId) {
      setSession(null);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      // The Core API client uses simple camelCase plural for queries and
      // returns `T | undefined`. We cast through `any` for both the
      // response shape and the field name (the regenerated types may
      // not yet include the custom object).
      const client = new CoreApiClient();
      const result: any = await client.query({
        portalSessions: {
          id: true,
          crmUserId: true,
          appUserId: true,
          email: true,
          token: true,
          expiresAt: true,
        },
      });

      const all: PortalSession[] = (result.portalSessions ?? []) as PortalSession[];
      const found = all.find((s) => s.crmUserId === currentCrmUserId) ?? null;

      if (found && new Date(found.expiresAt) > new Date()) {
        setSession(found);
      } else if (found) {
        // Expired: clean up.
        const client2 = new CoreApiClient();
        await client2.mutation({
          destroyPortalSession: {
            __args: { id: found.id },
            id: true,
          },
        });
        setSession(null);
      } else {
        setSession(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load session');
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, [currentCrmUserId]);

  const save = useCallback(
    async (input: Omit<PortalSession, 'id'>): Promise<PortalSession> => {
      const client = new CoreApiClient();
      const result: any = await client.mutation({
        createPortalSession: {
          __args: { data: input },
          id: true,
          crmUserId: true,
          appUserId: true,
          email: true,
          token: true,
          expiresAt: true,
        },
      });
      const created: PortalSession = result.createPortalSession;
      setSession(created);
      return created;
    },
    [],
  );

  const clear = useCallback(async () => {
    if (!session) return;
    const client = new CoreApiClient();
    await client.mutation({
      destroyPortalSession: {
        __args: { id: session.id },
        id: true,
      },
    });
    setSession(null);
  }, [session]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { session, loading, error, refresh, save, clear };
};
