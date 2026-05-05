import { http, HttpResponse } from 'msw'
import type {
  CmdFlagsResponse,
  EmbeddingsResponse,
  LoRAItem,
  OptionsModel,
  ProgressResponse,
  SamplerItem,
  SchedulerItem,
  SDModelItem,
  Txt2ImgResponse,
} from '@/shared/types/sd-api'

const BASE64_1x1_PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=='

export const handlers = [
  http.post('*/sdapi/v1/txt2img', () => {
    return HttpResponse.json<Txt2ImgResponse>({
      images: [BASE64_1x1_PNG],
      parameters: {},
      info: '{}',
    })
  }),

  http.get('*/sdapi/v1/progress', () => {
    return HttpResponse.json<ProgressResponse>({
      progress: 0.5,
      eta_relative: 5.0,
      state: {
        job: 'txt2img',
        job_no: 1,
        job_count: 1,
        sampling_step: 10,
        sampling_steps: 20,
      },
      current_image: null,
      textinfo: 'Step 10/20',
    })
  }),

  http.get('*/sdapi/v1/sd-models', () => {
    return HttpResponse.json<SDModelItem[]>([
      {
        title: 'SDXL Base 1.0',
        model_name: 'sd_xl_base_1.0',
        hash: 'abc123',
        sha256: 'def456',
        filename: 'sd_xl_base_1.0.safetensors',
        config: null,
      },
    ])
  }),

  http.get('*/sdapi/v1/samplers', () => {
    return HttpResponse.json<SamplerItem[]>([
      { name: 'Euler a', aliases: [], options: {} },
      { name: 'DPM++ 2M Karras', aliases: [], options: {} },
    ])
  }),

  http.get('*/sdapi/v1/schedulers', () => {
    return HttpResponse.json<SchedulerItem[]>([
      {
        name: 'automatic',
        label: 'Automatic',
        aliases: [],
        default_rho: 0,
        need_inner_model: false,
      },
    ])
  }),

  http.get('*/sdapi/v1/loras', () => {
    return HttpResponse.json<LoRAItem[]>([
      {
        name: 'detail_enhancer',
        alias: 'detail_enhancer',
        path: 'path/to/lora.safetensors',
      },
    ])
  }),

  http.get('*/sdapi/v1/embeddings', () => {
    return HttpResponse.json<EmbeddingsResponse>({
      loaded: {},
      skipped: {},
    })
  }),

  http.get('*/sdapi/v1/options', () => {
    return HttpResponse.json<OptionsModel>({
      sd_model_checkpoint: 'sd_xl_base_1.0',
      CLIP_stop_at_last_layers: 2,
    })
  }),

  http.post('*/sdapi/v1/options', () => {
    return HttpResponse.json({})
  }),

  http.get('*/sdapi/v1/cmd-flags', () => {
    return HttpResponse.json<CmdFlagsResponse>({
      api: true,
      listen: false,
    })
  }),

  http.post('*/sdapi/v1/interrupt', () => {
    return HttpResponse.json({})
  }),
]

export const errorHandlers = [
  http.post('*/sdapi/v1/txt2img', () => {
    return HttpResponse.json(
      { error: 'RuntimeError', detail: 'CUDA out of memory', body: '', errors: '' },
      { status: 500 },
    )
  }),
]

export const corsErrorHandler = http.get('*', () => {
  return new HttpResponse(null, { status: 403 })
})
