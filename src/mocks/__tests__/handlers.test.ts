import { server } from '@/mocks/server'
import { errorHandlers } from '@/mocks/handlers'

const BASE64_1x1_PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=='

describe('A1111 API handlers', () => {
  describe('POST /sdapi/v1/txt2img', () => {
    it('returns 200 with a generated image', async () => {
      const res = await fetch('http://localhost:7860/sdapi/v1/txt2img', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: 'a cat' }),
      })
      expect(res.status).toBe(200)
      const body = await res.json()
      expect(body).toHaveProperty('images')
      expect(Array.isArray(body.images)).toBe(true)
      expect(body.images[0]).toBe(BASE64_1x1_PNG)
      expect(body).toHaveProperty('parameters')
      expect(body).toHaveProperty('info', '{}')
    })
  })

  describe('GET /sdapi/v1/progress', () => {
    it('returns 200 with progress info', async () => {
      const res = await fetch('http://localhost:7860/sdapi/v1/progress')
      expect(res.status).toBe(200)
      const body = await res.json()
      expect(body).toHaveProperty('progress', 0.5)
      expect(body).toHaveProperty('eta_relative', 5.0)
      expect(body.state).toEqual({
        job: 'txt2img',
        job_no: 1,
        job_count: 1,
        sampling_step: 10,
        sampling_steps: 20,
      })
      expect(body).toHaveProperty('current_image', null)
      expect(body).toHaveProperty('textinfo', 'Step 10/20')
    })
  })

  describe('GET /sdapi/v1/sd-models', () => {
    it('returns 200 with model list', async () => {
      const res = await fetch('http://localhost:7860/sdapi/v1/sd-models')
      expect(res.status).toBe(200)
      const body = await res.json()
      expect(Array.isArray(body)).toBe(true)
      expect(body[0]).toHaveProperty('title', 'SDXL Base 1.0')
      expect(body[0]).toHaveProperty('model_name', 'sd_xl_base_1.0')
      expect(body[0]).toHaveProperty('hash', 'abc123')
      expect(body[0]).toHaveProperty('sha256', 'def456')
      expect(body[0]).toHaveProperty(
        'filename',
        'sd_xl_base_1.0.safetensors',
      )
      expect(body[0]).toHaveProperty('config', null)
    })
  })

  describe('GET /sdapi/v1/samplers', () => {
    it('returns 200 with sampler list', async () => {
      const res = await fetch('http://localhost:7860/sdapi/v1/samplers')
      expect(res.status).toBe(200)
      const body = await res.json()
      expect(Array.isArray(body)).toBe(true)
      expect(body).toHaveLength(2)
      expect(body[0]).toHaveProperty('name', 'Euler a')
      expect(body[1]).toHaveProperty('name', 'DPM++ 2M Karras')
    })
  })

  describe('GET /sdapi/v1/schedulers', () => {
    it('returns 200 with scheduler list', async () => {
      const res = await fetch('http://localhost:7860/sdapi/v1/schedulers')
      expect(res.status).toBe(200)
      const body = await res.json()
      expect(Array.isArray(body)).toBe(true)
      expect(body[0]).toHaveProperty('name', 'automatic')
      expect(body[0]).toHaveProperty('label', 'Automatic')
      expect(body[0]).toHaveProperty('default_rho', 0)
      expect(body[0]).toHaveProperty('need_inner_model', false)
    })
  })

  describe('GET /sdapi/v1/loras', () => {
    it('returns 200 with LoRA list', async () => {
      const res = await fetch('http://localhost:7860/sdapi/v1/loras')
      expect(res.status).toBe(200)
      const body = await res.json()
      expect(Array.isArray(body)).toBe(true)
      expect(body[0]).toHaveProperty('name', 'detail_enhancer')
      expect(body[0]).toHaveProperty('alias', 'detail_enhancer')
      expect(body[0]).toHaveProperty('path', 'path/to/lora.safetensors')
    })
  })

  describe('GET /sdapi/v1/embeddings', () => {
    it('returns 200 with embeddings map', async () => {
      const res = await fetch('http://localhost:7860/sdapi/v1/embeddings')
      expect(res.status).toBe(200)
      const body = await res.json()
      expect(body).toHaveProperty('loaded')
      expect(body).toHaveProperty('skipped')
    })
  })

  describe('GET /sdapi/v1/options', () => {
    it('returns 200 with options', async () => {
      const res = await fetch('http://localhost:7860/sdapi/v1/options')
      expect(res.status).toBe(200)
      const body = await res.json()
      expect(body).toHaveProperty('sd_model_checkpoint', 'sd_xl_base_1.0')
      expect(body).toHaveProperty('CLIP_stop_at_last_layers', 2)
    })
  })

  describe('POST /sdapi/v1/options', () => {
    it('returns 200 on success', async () => {
      const res = await fetch('http://localhost:7860/sdapi/v1/options', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sd_model_checkpoint: 'other' }),
      })
      expect(res.status).toBe(200)
    })
  })

  describe('GET /sdapi/v1/cmd-flags', () => {
    it('returns 200 with command flags', async () => {
      const res = await fetch('http://localhost:7860/sdapi/v1/cmd-flags')
      expect(res.status).toBe(200)
      const body = await res.json()
      expect(body).toHaveProperty('api', true)
      expect(body).toHaveProperty('listen', false)
    })
  })

  describe('POST /sdapi/v1/interrupt', () => {
    it('returns 200 on success', async () => {
      const res = await fetch('http://localhost:7860/sdapi/v1/interrupt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
      expect(res.status).toBe(200)
    })
  })

  describe('error handlers', () => {
    it('txt2img returns 500 with error body when error handler is active', async () => {
      server.use(...errorHandlers)
      const res = await fetch('http://localhost:7860/sdapi/v1/txt2img', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: 'test' }),
      })
      expect(res.status).toBe(500)
      const body = await res.json()
      expect(body).toHaveProperty('error', 'RuntimeError')
      expect(body).toHaveProperty('detail', 'CUDA out of memory')
      expect(body).toHaveProperty('body', '')
      expect(body).toHaveProperty('errors', '')
    })
  })
})
