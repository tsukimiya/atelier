import { generationSettingsSchema, connectionSettingsSchema, presetSchema } from "../schemas";

describe("generationSettingsSchema", () => {
  it("validates correct generation settings", () => {
    const result = generationSettingsSchema.safeParse({
      sampler_name: "Euler a",
      scheduler: "automatic",
      steps: 28,
      cfg_scale: 7,
      seed: -1,
      batch_size: 1,
      n_iter: 1,
      width: 512,
      height: 512,
      enable_hr: false,
      hr_scale: 2,
      hr_second_pass_steps: 0,
      denoising_strength: 0.55,
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing sampler_name", () => {
    const result = generationSettingsSchema.safeParse({
      steps: 28,
      cfg_scale: 7,
      seed: -1,
      batch_size: 1,
      n_iter: 1,
      width: 512,
      height: 512,
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty sampler_name", () => {
    const result = generationSettingsSchema.safeParse({
      sampler_name: "",
      steps: 28,
      cfg_scale: 7,
      seed: -1,
      batch_size: 1,
      n_iter: 1,
      width: 512,
      height: 512,
    });
    expect(result.success).toBe(false);
  });

  it("rejects steps below 1", () => {
    const result = generationSettingsSchema.safeParse({
      sampler_name: "Euler a",
      steps: 0,
      cfg_scale: 7,
      seed: -1,
      batch_size: 1,
      n_iter: 1,
      width: 512,
      height: 512,
    });
    expect(result.success).toBe(false);
  });

  it("rejects steps above 150", () => {
    const result = generationSettingsSchema.safeParse({
      sampler_name: "Euler a",
      steps: 151,
      cfg_scale: 7,
      seed: -1,
      batch_size: 1,
      n_iter: 1,
      width: 512,
      height: 512,
    });
    expect(result.success).toBe(false);
  });

  it("rejects cfg_scale above 30", () => {
    const result = generationSettingsSchema.safeParse({
      sampler_name: "Euler a",
      steps: 28,
      cfg_scale: 31,
      seed: -1,
      batch_size: 1,
      n_iter: 1,
      width: 512,
      height: 512,
    });
    expect(result.success).toBe(false);
  });

  it("applies default values for missing optional fields", () => {
    const result = generationSettingsSchema.safeParse({
      sampler_name: "Euler a",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.steps).toBe(28);
      expect(result.data.cfg_scale).toBe(7);
      expect(result.data.seed).toBe(-1);
      expect(result.data.scheduler).toBe("automatic");
      expect(result.data.width).toBe(512);
      expect(result.data.height).toBe(512);
      expect(result.data.denoising_strength).toBe(0.55);
    }
  });
});

describe("connectionSettingsSchema", () => {
  it("validates a valid URL", () => {
    const result = connectionSettingsSchema.safeParse({
      serverUrl: "http://localhost:7860",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid URL", () => {
    const result = connectionSettingsSchema.safeParse({
      serverUrl: "not-a-url",
    });
    expect(result.success).toBe(false);
  });
});

describe("presetSchema", () => {
  it("validates a complete preset", () => {
    const result = presetSchema.safeParse({
      version: 1,
      name: "My Preset",
      timestamp: new Date().toISOString(),
      settings: {
        sampler_name: "Euler a",
        steps: 28,
        cfg_scale: 7,
        seed: -1,
        batch_size: 1,
        n_iter: 1,
        width: 512,
        height: 512,
      },
      prompt: "a cat",
      negativePrompt: "bad anatomy",
    });
    expect(result.success).toBe(true);
  });

  it("validates a preset without optional prompt fields", () => {
    const result = presetSchema.safeParse({
      version: 1,
      name: "Minimal Preset",
      timestamp: new Date().toISOString(),
      settings: {
        sampler_name: "DPM++ 2M Karras",
        steps: 30,
        cfg_scale: 7.5,
        seed: 42,
        batch_size: 1,
        n_iter: 1,
        width: 512,
        height: 768,
      },
    });
    expect(result.success).toBe(true);
  });
});
