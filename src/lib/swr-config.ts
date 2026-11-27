import api from "@/lib/axios";
import { SWRConfiguration } from "swr";

export const swrConfig: SWRConfiguration = {
  fetcher: (url: string) => api.get(url).then((res) => res.data),
  revalidateOnFocus: false,
  shouldRetryOnError: false,
};
