"use client";

import { useEffect, useMemo } from "react";
import { SWRConfig } from "swr";
import type { State } from "swr";
import { SESSION_STORAGE_KEY } from "@/lib/auth-storage";
import { swrConfig } from "@/lib/swr-config";
import { useAuthStore } from "@/stores/useAuthStore";

function SessionCache({ children }: { children: React.ReactNode }) {
  const cache = useMemo(() => new Map<string, State<unknown, unknown>>(), []);
  useEffect(() => () => cache.clear(), [cache]);
  return (
    <SWRConfig value={{ ...swrConfig, provider: () => cache }}>
      {children}
    </SWRConfig>
  );
}

export default function SessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const sessionId = useAuthStore((state) => state.sessionId);
  useEffect(() => {
    void useAuthStore.getState().hydrate();
    const sync = (event: StorageEvent) => {
      if (event.key === SESSION_STORAGE_KEY || event.key === null)
        useAuthStore.getState().syncFromStorage();
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  // Remounting also resets private form/mutation state, not just SWR results.
  return <SessionCache key={sessionId ?? "guest"}>{children}</SessionCache>;
}
