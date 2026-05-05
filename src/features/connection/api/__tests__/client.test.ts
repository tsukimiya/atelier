import { createSDApiClient } from "../client";
import { vi } from "vitest";

function mockFetch(response: { ok: boolean; status?: number; statusText?: string; json?: unknown; text?: string }) {
  globalThis.fetch = vi.fn().mockResolvedValue({
    ok: response.ok,
    status: response.status ?? 200,
    statusText: response.statusText ?? "OK",
    json: vi.fn().mockResolvedValue(response.json ?? {}),
    text: vi.fn().mockResolvedValue(response.text ?? ""),
  } as unknown as Response);
}

describe("createSDApiClient", () => {
  const baseUrl = "http://localhost:7860";

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("constructs correct URL for txt2img POST", async () => {
    mockFetch({ ok: true, json: { images: [], parameters: {}, info: "" } });
    const client = createSDApiClient(baseUrl);
    await client.txt2img({
      prompt: "a cat",
      negative_prompt: "",
      seed: -1,
      sampler_name: "Euler a",
      batch_size: 1,
      n_iter: 1,
      steps: 28,
      cfg_scale: 7,
      width: 512,
      height: 512,
    });

    expect(globalThis.fetch).toHaveBeenCalledWith(
      "http://localhost:7860/sdapi/v1/txt2img",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: expect.stringContaining("a cat"),
      })
    );
  });

  it("sends proper POST body with JSON payload", async () => {
    mockFetch({ ok: true, json: { images: [], parameters: {}, info: "" } });
    const client = createSDApiClient(baseUrl);
    const payload = {
      prompt: "test prompt",
      negative_prompt: "test negative",
      seed: 42,
      sampler_name: "DPM++ 2M Karras",
      batch_size: 2,
      n_iter: 3,
      steps: 30,
      cfg_scale: 8,
      width: 768,
      height: 512,
    };
    await client.txt2img(payload);

    const callArgs = (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls[0];
    const requestInit = callArgs[1] as RequestInit;
    const body = JSON.parse(requestInit.body as string);
    expect(body).toEqual(payload);
  });

  it("constructs correct URL for getProgress with skip_current_image", async () => {
    mockFetch({ ok: true, json: { progress: 0.5, eta_relative: 10, state: { job: "", job_no: 0, job_count: 1, sampling_step: 5, sampling_steps: 20 }, current_image: null, textinfo: null } });
    const client = createSDApiClient(baseUrl);
    await client.getProgress();

    expect(globalThis.fetch).toHaveBeenCalledWith(
      "http://localhost:7860/sdapi/v1/progress?skip_current_image=true"
    );
  });

  it("constructs correct URL for getModels", async () => {
    mockFetch({ ok: true, json: [] });
    const client = createSDApiClient(baseUrl);
    await client.getModels();

    expect(globalThis.fetch).toHaveBeenCalledWith(
      "http://localhost:7860/sdapi/v1/sd-models"
    );
  });

  it("constructs correct URL for getSamplers", async () => {
    mockFetch({ ok: true, json: [] });
    const client = createSDApiClient(baseUrl);
    await client.getSamplers();

    expect(globalThis.fetch).toHaveBeenCalledWith(
      "http://localhost:7860/sdapi/v1/samplers"
    );
  });

  it("constructs correct URL for getSchedulers", async () => {
    mockFetch({ ok: true, json: [] });
    const client = createSDApiClient(baseUrl);
    await client.getSchedulers();

    expect(globalThis.fetch).toHaveBeenCalledWith(
      "http://localhost:7860/sdapi/v1/schedulers"
    );
  });

  it("constructs correct URL for getLoRAs", async () => {
    mockFetch({ ok: true, json: [] });
    const client = createSDApiClient(baseUrl);
    await client.getLoRAs();

    expect(globalThis.fetch).toHaveBeenCalledWith(
      "http://localhost:7860/sdapi/v1/loras"
    );
  });

  it("constructs correct URL for getEmbeddings", async () => {
    mockFetch({ ok: true, json: { loaded: {}, skipped: {} } });
    const client = createSDApiClient(baseUrl);
    await client.getEmbeddings();

    expect(globalThis.fetch).toHaveBeenCalledWith(
      "http://localhost:7860/sdapi/v1/embeddings"
    );
  });

  it("constructs correct URL for getOptions", async () => {
    mockFetch({ ok: true, json: {} });
    const client = createSDApiClient(baseUrl);
    await client.getOptions();

    expect(globalThis.fetch).toHaveBeenCalledWith(
      "http://localhost:7860/sdapi/v1/options"
    );
  });

  it("sends proper POST body for setOptions", async () => {
    mockFetch({ ok: true });
    const client = createSDApiClient(baseUrl);
    const options = { sd_model_checkpoint: "model.safetensors" };
    await client.setOptions(options);

    const callArgs = (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls[0];
    const requestInit = callArgs[1] as RequestInit;
    expect(requestInit.method).toBe("POST");
    expect(JSON.parse(requestInit.body as string)).toEqual(options);
  });

  it("constructs correct URL for getCmdFlags", async () => {
    mockFetch({ ok: true, json: {} });
    const client = createSDApiClient(baseUrl);
    await client.getCmdFlags();

    expect(globalThis.fetch).toHaveBeenCalledWith(
      "http://localhost:7860/sdapi/v1/cmd-flags"
    );
  });

  it("sends POST for interrupt", async () => {
    mockFetch({ ok: true });
    const client = createSDApiClient(baseUrl);
    await client.interrupt();

    expect(globalThis.fetch).toHaveBeenCalledWith(
      "http://localhost:7860/sdapi/v1/interrupt",
      expect.objectContaining({ method: "POST" })
    );
  });

  it("throws ApiErrorResponse on non-2xx response", async () => {
    mockFetch({ ok: false, status: 500, statusText: "Internal Server Error", json: { error: "Server Error", detail: "detail", body: "body", errors: "errors" } });
    const client = createSDApiClient(baseUrl);
    await expect(client.getModels()).rejects.toThrow("Server Error");
  });

  it("handles trailing slash in baseUrl", async () => {
    mockFetch({ ok: true, json: [] });
    const client = createSDApiClient("http://localhost:7860/");
    await client.getModels();

    expect(globalThis.fetch).toHaveBeenCalledWith(
      "http://localhost:7860/sdapi/v1/sd-models"
    );
  });
});
