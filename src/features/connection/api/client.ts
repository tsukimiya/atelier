import type {
  ApiErrorResponse,
  CmdFlagsResponse,
  EmbeddingsResponse,
  LoRAItem,
  OptionsModel,
  ProgressResponse,
  SamplerItem,
  SchedulerItem,
  SDModelItem,
  Txt2ImgRequest,
  Txt2ImgResponse,
} from "@/shared/types/sd-api";

class ApiError extends Error {
  response: ApiErrorResponse;

  constructor(response: ApiErrorResponse) {
    super(response.error || response.detail || "API request failed");
    this.name = "ApiError";
    this.response = response;
  }
}

async function checkResponse(res: Response): Promise<void> {
  if (!res.ok) {
    let errorBody: ApiErrorResponse;
    try {
      errorBody = (await res.json()) as ApiErrorResponse;
    } catch {
      errorBody = {
        error: `HTTP ${res.status}`,
        detail: res.statusText,
        body: await res.text(),
        errors: res.statusText,
      };
    }
    throw new ApiError(errorBody);
  }
}

export interface SDApiClient {
  txt2img(payload: Txt2ImgRequest): Promise<Txt2ImgResponse>;
  getProgress(): Promise<ProgressResponse>;
  getModels(): Promise<SDModelItem[]>;
  getSamplers(): Promise<SamplerItem[]>;
  getSchedulers(): Promise<SchedulerItem[]>;
  getLoRAs(): Promise<LoRAItem[]>;
  getEmbeddings(): Promise<EmbeddingsResponse>;
  getOptions(): Promise<OptionsModel>;
  setOptions(options: OptionsModel): Promise<void>;
  getCmdFlags(): Promise<CmdFlagsResponse>;
  interrupt(): Promise<void>;
}

export function createSDApiClient(baseUrl: string): SDApiClient {
  const url = (path: string) => {
    const normalized = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
    return `${normalized}${path}`;
  };

  return {
    async txt2img(payload: Txt2ImgRequest): Promise<Txt2ImgResponse> {
      const res = await fetch(url("/sdapi/v1/txt2img"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      await checkResponse(res);
      return (await res.json()) as Txt2ImgResponse;
    },

    async getProgress(): Promise<ProgressResponse> {
      const res = await fetch(url("/sdapi/v1/progress?skip_current_image=true"));
      await checkResponse(res);
      return (await res.json()) as ProgressResponse;
    },

    async getModels(): Promise<SDModelItem[]> {
      const res = await fetch(url("/sdapi/v1/sd-models"));
      await checkResponse(res);
      return (await res.json()) as SDModelItem[];
    },

    async getSamplers(): Promise<SamplerItem[]> {
      const res = await fetch(url("/sdapi/v1/samplers"));
      await checkResponse(res);
      return (await res.json()) as SamplerItem[];
    },

    async getSchedulers(): Promise<SchedulerItem[]> {
      const res = await fetch(url("/sdapi/v1/schedulers"));
      await checkResponse(res);
      return (await res.json()) as SchedulerItem[];
    },

    async getLoRAs(): Promise<LoRAItem[]> {
      const res = await fetch(url("/sdapi/v1/loras"));
      await checkResponse(res);
      return (await res.json()) as LoRAItem[];
    },

    async getEmbeddings(): Promise<EmbeddingsResponse> {
      const res = await fetch(url("/sdapi/v1/embeddings"));
      await checkResponse(res);
      return (await res.json()) as EmbeddingsResponse;
    },

    async getOptions(): Promise<OptionsModel> {
      const res = await fetch(url("/sdapi/v1/options"));
      await checkResponse(res);
      return (await res.json()) as OptionsModel;
    },

    async setOptions(options: OptionsModel): Promise<void> {
      const res = await fetch(url("/sdapi/v1/options"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(options),
      });
      await checkResponse(res);
    },

    async getCmdFlags(): Promise<CmdFlagsResponse> {
      const res = await fetch(url("/sdapi/v1/cmd-flags"));
      await checkResponse(res);
      return (await res.json()) as CmdFlagsResponse;
    },

    async interrupt(): Promise<void> {
      const res = await fetch(url("/sdapi/v1/interrupt"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      await checkResponse(res);
    },
  };
}
