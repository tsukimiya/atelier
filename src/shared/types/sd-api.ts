export interface Txt2ImgRequest {
  prompt: string;
  negative_prompt: string;
  styles?: string[];
  seed: number;
  subseed?: number;
  subseed_strength?: number;
  sampler_name: string;
  scheduler?: string;
  batch_size: number;
  n_iter: number;
  steps: number;
  cfg_scale: number;
  width: number;
  height: number;
  restore_faces?: boolean;
  tiling?: boolean;
  enable_hr?: boolean;
  firstphase_width?: number;
  firstphase_height?: number;
  hr_scale?: number;
  hr_upscaler?: string;
  hr_second_pass_steps?: number;
  hr_resize_x?: number;
  hr_resize_y?: number;
  hr_sampler_name?: string;
  hr_scheduler?: string;
  denoising_strength?: number;
  override_settings?: Record<string, unknown>;
  override_settings_restore_afterwards?: boolean;
  alwayson_scripts?: Record<string, { args: unknown[] }>;
  script_name?: string;
  script_args?: unknown[];
  send_images?: boolean;
  save_images?: boolean;
  force_task_id?: string;
}

export interface Txt2ImgResponse {
  images: string[];
  parameters: Record<string, unknown>;
  info: string;
}

export interface ProgressResponse {
  progress: number;
  eta_relative: number;
  state: {
    job: string;
    job_no: number;
    job_count: number;
    sampling_step: number;
    sampling_steps: number;
  };
  current_image: string | null;
  textinfo: string | null;
}

export interface SDModelItem {
  title: string;
  model_name: string;
  hash: string;
  sha256: string;
  filename: string;
  config: string | null;
}

export interface SamplerItem {
  name: string;
  aliases: string[];
  options: Record<string, string>;
}

export interface SchedulerItem {
  name: string;
  label: string;
  aliases: string[];
  default_rho: number;
  need_inner_model: boolean;
}

export interface LoRAItem {
  name: string;
  alias: string;
  path: string;
  filename?: string;
  metadata?: Record<string, unknown>;
}

export interface EmbeddingItem {
  step: number;
  sd_checkpoint: string | null;
  sd_checkpoint_name: string | null;
  shape: number;
  vectors: number;
}

export interface EmbeddingsResponse {
  loaded: Record<string, EmbeddingItem>;
  skipped: Record<string, EmbeddingItem>;
}

export interface OptionsModel {
  sd_model_checkpoint?: string;
  CLIP_stop_at_last_layers?: number;
  [key: string]: unknown;
}

export interface CmdFlagsResponse {
  [key: string]: unknown;
}

export interface ApiErrorResponse {
  error: string;
  detail: string;
  body: string;
  errors: string;
}
