import { z } from "zod";

export const connectionSettingsSchema = z.object({
  serverUrl: z.string().url(),
});

export const generationSettingsSchema = z.object({
  sampler_name: z.string().min(1, "Sampler is required"),
  scheduler: z.string().default("automatic"),
  steps: z.number().int().min(1).max(150).default(28),
  cfg_scale: z.number().min(0).max(30).default(7),
  seed: z.number().int().min(-1).default(-1),
  batch_size: z.number().int().min(1).max(16).default(1),
  n_iter: z.number().int().min(1).max(100).default(1),
  width: z.number().int().min(64).max(2048).default(512),
  height: z.number().int().min(64).max(2048).default(512),
  enable_hr: z.boolean().default(false),
  hr_sampler_name: z.string().optional(),
  hr_scale: z.number().min(1).max(4).default(2),
  hr_upscaler: z.string().optional(),
  hr_second_pass_steps: z.number().int().min(0).max(150).default(0),
  denoising_strength: z.number().min(0).max(1).default(0.55),
});

export const presetSchema = z.object({
  version: z.number(),
  name: z.string(),
  timestamp: z.string(),
  settings: generationSettingsSchema,
  prompt: z.string().optional(),
  negativePrompt: z.string().optional(),
});

export type ConnectionSettings = z.infer<typeof connectionSettingsSchema>;
export type GenerationSettings = z.infer<typeof generationSettingsSchema>;
export type Preset = z.infer<typeof presetSchema>;
