import { createContext, useContext } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { ReactElement, ReactNode } from "react";
import type { Txt2ImgRequest } from "@/shared/types/sd-api";
import type { SDApiClient } from "./client";

export const SDApiContext = createContext<SDApiClient | null>(null);

export function SDApiProvider({
  client,
  children,
}: {
  client: SDApiClient;
  children: ReactNode;
}): ReactElement {
  return (
    <SDApiContext.Provider value={client}>{children}</SDApiContext.Provider>
  );
}

export function useSDApi(): SDApiClient {
  const client = useContext(SDApiContext);
  if (!client) {
    throw new Error("useSDApi must be used within an SDApiProvider");
  }
  return client;
}

export function useModels() {
  const client = useSDApi();
  return useQuery({
    queryKey: ["sd-models"],
    queryFn: () => client.getModels(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useSamplers() {
  const client = useSDApi();
  return useQuery({
    queryKey: ["sd-samplers"],
    queryFn: () => client.getSamplers(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useSchedulers() {
  const client = useSDApi();
  return useQuery({
    queryKey: ["sd-schedulers"],
    queryFn: () => client.getSchedulers(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useLoRAs() {
  const client = useSDApi();
  return useQuery({
    queryKey: ["sd-loras"],
    queryFn: () => client.getLoRAs(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useTxt2Img() {
  const client = useSDApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Txt2ImgRequest) => client.txt2img(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sd-progress"] });
    },
  });
}

export function useInterrupt() {
  const client = useSDApi();
  return useMutation({
    mutationFn: () => client.interrupt(),
  });
}

export function useProgress(enabled: boolean) {
  const client = useSDApi();
  return useQuery({
    queryKey: ["sd-progress"],
    queryFn: () => client.getProgress(),
    refetchInterval: enabled ? 500 : false,
    enabled,
  });
}
