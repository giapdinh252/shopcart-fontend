"use client";

import useSWRMutation from "swr/mutation";
import { useAuthStore } from "@/stores/useAuthStore";
import { assertSession, privateKey } from "@/lib/private-session";
import type { PrivateKey } from "@/lib/private-session";

export function useSessionMutation<Data, Arg>(
  url: string | null,
  fetcher: (url: string, arg: Arg, sessionId: string) => Promise<Data>,
) {
  const sessionId = useAuthStore((state) => state.sessionId);
  const mutation = useSWRMutation(
    url ? privateKey(sessionId, url) : null,
    async ([, expected, endpoint]: PrivateKey, { arg }: { arg: Arg }) => {
      assertSession(expected);
      return fetcher(endpoint, arg, expected);
    },
  );
  return {
    ...mutation,
    trigger: async (arg: Arg) => {
      // Check before entering SWR: an unmounted provider no longer owns a cache.
      assertSession(sessionId);
      // SWR's conditional trigger overloads cannot narrow a generic Arg here.
      // This wrapper always supplies Arg and keeps the default throwOnError=true.
      const result = await (mutation.trigger as (value: Arg) => Promise<Data>)(arg);
      assertSession(sessionId);
      return result;
    },
  };
}
