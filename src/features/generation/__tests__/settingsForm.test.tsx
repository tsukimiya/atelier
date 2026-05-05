import { render, screen, fireEvent } from "@testing-library/react"
import { SettingsForm } from "../components/SettingsForm"
import { generationSettingsSchema } from "@/shared/types/schemas"

const {
  mockUpdateSettings,
  mockResetToDefaults,
  getStoreState,
  setStoreState,
} = vi.hoisted(() => {
  const mockUpdateSettings = vi.fn()
  const mockResetToDefaults = vi.fn()
  const state = {
    samplerName: "DPM++ 2M Karras",
    scheduler: "automatic",
    steps: 28,
    cfgScale: 7,
    seed: -1,
    batchSize: 1,
    nIter: 1,
    width: 512,
    height: 512,
    enableHr: false,
    hrSamplerName: "DPM++ 2M Karras",
    hrScale: 2,
    hrUpscaler: "R-ESRGAN 4x+ Anime6B",
    hrSecondPassSteps: 10,
    denoisingStrength: 0.55,
  }
  return {
    mockUpdateSettings,
    mockResetToDefaults,
    getStoreState: () => ({ ...state }),
    setStoreState: (patch: Partial<typeof state>) => Object.assign(state, patch),
  }
})

vi.mock("../store/settingsStore", () => ({
  useSettingsStore: (selector?: (s: Record<string, unknown>) => unknown) => {
    const s = {
      ...getStoreState(),
      updateSettings: mockUpdateSettings,
      resetToDefaults: mockResetToDefaults,
    }
    return selector ? selector(s) : s
  },
}))

beforeEach(() => {
  vi.clearAllMocks()
  setStoreState({
    samplerName: "DPM++ 2M Karras",
    scheduler: "automatic",
    steps: 28,
    cfgScale: 7,
    seed: -1,
    batchSize: 1,
    nIter: 1,
    width: 512,
    height: 512,
    enableHr: false,
    hrSamplerName: "DPM++ 2M Karras",
    hrScale: 2,
    hrUpscaler: "R-ESRGAN 4x+ Anime6B",
    hrSecondPassSteps: 10,
    denoisingStrength: 0.55,
  })
})

it("renders all basic settings fields", () => {
  render(<SettingsForm />)
  expect(screen.getByLabelText("Sampler")).toBeInTheDocument()
  expect(screen.getByLabelText("Scheduler")).toBeInTheDocument()
  expect(screen.getByLabelText("Steps")).toBeInTheDocument()
  // Slider labels use <span> which is non-labellable; use getByText
  expect(screen.getByText(/CFG Scale/)).toBeInTheDocument()
  expect(screen.getByLabelText("Seed")).toBeInTheDocument()
  expect(screen.getByLabelText("Batch Count")).toBeInTheDocument()
  expect(screen.getByLabelText("Batch Size")).toBeInTheDocument()
  expect(screen.getByLabelText("Width")).toBeInTheDocument()
  expect(screen.getByLabelText("Height")).toBeInTheDocument()
})

it("renders hires.fix section toggle", () => {
  render(<SettingsForm />)
  expect(screen.getByText("Hires. Fix")).toBeInTheDocument()
})

it("renders hires.fix fields when enabled", () => {
  setStoreState({ enableHr: true })
  render(<SettingsForm />)
  expect(screen.getByLabelText("HR Sampler")).toBeInTheDocument()
  expect(screen.getByLabelText("HR Steps")).toBeInTheDocument()
  // Slider labels - use getByText
  expect(screen.getByText(/Upscale \(/)).toBeInTheDocument()
  expect(screen.getByLabelText("HR Upscaler")).toBeInTheDocument()
  expect(screen.getByText(/Denoising Strength \(/)).toBeInTheDocument()
})

it("has a submit button", () => {
  render(<SettingsForm />)
  expect(
    screen.getByRole("button", { name: "Apply Settings" }),
  ).toBeInTheDocument()
})

it("has a random seed button", () => {
  render(<SettingsForm />)
  expect(
    screen.getByRole("button", { name: "Random" }),
  ).toBeInTheDocument()
})

it("random seed button sets seed to -1", () => {
  render(<SettingsForm />)
  const seedInput = screen.getByLabelText("Seed")
  fireEvent.change(seedInput, { target: { value: "42" } })
  fireEvent.click(screen.getByRole("button", { name: "Random" }))
  expect(seedInput).toHaveValue(-1)
})

it("preset buttons set width and height", () => {
  render(<SettingsForm />)
  const widthInput = screen.getByLabelText("Width")
  const heightInput = screen.getByLabelText("Height")

  fireEvent.click(screen.getByRole("button", { name: "1024×1024" }))
  expect(widthInput).toHaveValue(1024)
  expect(heightInput).toHaveValue(1024)

  fireEvent.click(screen.getByRole("button", { name: "512×512" }))
  expect(widthInput).toHaveValue(512)
  expect(heightInput).toHaveValue(512)
})

it("calls store.updateSettings on submit with valid data", async () => {
  render(<SettingsForm />)
  fireEvent.click(screen.getByRole("button", { name: "Apply Settings" }))
  await vi.waitFor(() => {
    expect(mockUpdateSettings).toHaveBeenCalled()
  })
})

it("rejects steps=0 via schema validation", () => {
  const result = generationSettingsSchema.safeParse({
    sampler_name: "Euler a",
    steps: 0,
  })
  expect(result.success).toBe(false)
})

it("rejects steps=151 via schema validation", () => {
  const result = generationSettingsSchema.safeParse({
    sampler_name: "Euler a",
    steps: 151,
  })
  expect(result.success).toBe(false)
})
