import { useEffect, useState } from 'react';
import { useAsyncError } from './useAsyncError.js';

/**
 * A memoized read identifies one selection. Returning to A after B must
 * discard work from the first visit to A. Filter the snapshot during
 * render as well as cancelling its effect so no render shows the previous row.
 */
export function useItemRead<V>(read: (() => Promise<V | null>) | undefined) {
  const { throwAsyncError } = useAsyncError();
  const [result, setResult] = useState<{ read: typeof read; item: V | null } | null>(null);
  const current = read && result?.read === read ? result : null;

  useEffect(() => {
    if (!read) {
      setResult(null);
      return;
    }
    let active = true;
    const load = async () => {
      try {
        const item = await read();
        if (active) setResult({ read, item });
      } catch (error) {
        if (active) throwAsyncError(error instanceof Error ? error : new Error(String(error)));
      }
    };
    void load();
    return () => { active = false; };
  }, [read, throwAsyncError]);

  return { item: current?.item ?? null, isLoading: !!read && !current };
}
