import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form"
import { Input } from "@/shared/ui/components/input"
import { Button } from "@/shared/ui/components/button"
import { Slider } from "@/shared/ui/components/slider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/components/select"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/shared/ui/collapsible"
import { ChevronDown } from "lucide-react"
import { useTranslation } from "react-i18next"
import { useGenerationSettings } from "../hooks/useGenerationSettings"

const SAMPLERS = [
  "Euler a",
  "Euler",
  "DPM++ 2M Karras",
  "DPM++ SDE Karras",
  "DDIM",
  "UniPC",
  "LCM",
]

const SCHEDULERS = ["automatic", "karras", "exponential", "sgm_uniform", "simple"]

const UPSCALERS = [
  "Latent",
  "R-ESRGAN 4x+",
  "R-ESRGAN 4x+ Anime6B",
  "4x-UltraSharp",
  "4x-AnimeSharp",
  "Lanczos",
  "Nearest",
]

const RESOLUTION_PRESETS = [
  { label: "512\u00d7512", width: 512, height: 512 },
  { label: "768\u00d71344", width: 768, height: 1344 },
  { label: "832\u00d71216", width: 832, height: 1216 },
  { label: "896\u00d71152", width: 896, height: 1152 },
  { label: "1024\u00d71024", width: 1024, height: 1024 },
]

export function SettingsForm() {
  const { form, onSubmit } = useGenerationSettings()
  const enableHr = form.watch("enable_hr")
  const { t } = useTranslation()

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
      >
        {/* Sampler */}
        <FormField
          control={form.control}
          name="sampler_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('generation.sampler')}</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={t('generation.selectSampler')} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {SAMPLERS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Scheduler */}
        <FormField
          control={form.control}
          name="scheduler"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('generation.scheduler')}</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={t('generation.selectScheduler')} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {SCHEDULERS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Steps */}
        <FormField
          control={form.control}
          name="steps"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('generation.steps')}</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min={1}
                  max={150}
                  {...field}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* CFG Scale */}
        <FormField
          control={form.control}
          name="cfg_scale"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('generation.cfgScale')} ({field.value})</FormLabel>
              <FormControl>
                <Slider
                  min={0}
                  max={30}
                  step={0.5}
                  value={[field.value]}
                  onValueChange={(vals) => field.onChange(vals[0])}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Seed */}
        <FormField
          control={form.control}
          name="seed"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('generation.seed')}</FormLabel>
              <div className="flex gap-2">
                <FormControl>
                  <Input
                    type="number"
                    min={-1}
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => field.onChange(-1)}
                  aria-label={t('generation.random')}
                >
                  🎲
                </Button>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Batch Count */}
        <FormField
          control={form.control}
          name="n_iter"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('generation.batchCount')}</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  {...field}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Batch Size */}
        <FormField
          control={form.control}
          name="batch_size"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('generation.batchSize')}</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min={1}
                  max={16}
                  {...field}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Width x Height */}
        <div className="flex flex-col gap-2">
          <div className="flex gap-2 items-end">
            <FormField
              control={form.control}
              name="width"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel>{t('generation.width')}</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={64}
                      max={2048}
                      step={8}
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <span className="text-muted-foreground pb-2">×</span>
            <FormField
              control={form.control}
              name="height"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel>{t('generation.height')}</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={64}
                      max={2048}
                      step={8}
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {RESOLUTION_PRESETS.map((preset) => (
              <Button
                key={preset.label}
                type="button"
                variant="outline"
                size="xs"
                onClick={() => {
                  form.setValue("width", preset.width, {
                    shouldValidate: true,
                  })
                  form.setValue("height", preset.height, {
                    shouldValidate: true,
                  })
                }}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Hires.fix */}
        <Collapsible open={enableHr} className="border rounded-lg">
          <CollapsibleTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              className="w-full justify-between rounded-none rounded-t-lg"
              onClick={() =>
                form.setValue("enable_hr", !enableHr, {
                  shouldValidate: true,
                })
              }
            >
              <span>{t('generation.hiresFix')}</span>
              <ChevronDown
                className="size-4 transition-transform duration-200"
                style={{
                  transform: enableHr ? "rotate(180deg)" : "rotate(0deg)",
                }}
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="flex flex-col gap-4 p-4 pt-0">
            {/* HR Sampler */}
            <FormField
              control={form.control}
              name="hr_sampler_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('generation.hrSampler')}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('generation.sameAsSampler')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {SAMPLERS.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* HR Steps */}
            <FormField
              control={form.control}
              name="hr_second_pass_steps"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('generation.hrSteps')}</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={0}
                      max={150}
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* HR Upscale */}
            <FormField
              control={form.control}
              name="hr_scale"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('generation.upscale')} ({field.value}×)</FormLabel>
                  <FormControl>
                    <Slider
                      min={1}
                      max={4}
                      step={0.5}
                      value={[field.value]}
                      onValueChange={(vals) => field.onChange(vals[0])}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* HR Upscaler */}
            <FormField
              control={form.control}
              name="hr_upscaler"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('generation.hrUpscaler')}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value || ""}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('generation.selectUpscaler')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {UPSCALERS.map((u) => (
                        <SelectItem key={u} value={u}>
                          {u}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Denoising Strength */}
            <FormField
              control={form.control}
              name="denoising_strength"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t('generation.denoising')} ({field.value.toFixed(2)})
                  </FormLabel>
                  <FormControl>
                    <Slider
                      min={0}
                      max={1}
                      step={0.01}
                      value={[field.value]}
                      onValueChange={(vals) => field.onChange(vals[0])}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CollapsibleContent>
        </Collapsible>

        <Button type="submit">{t('generation.applySettings')}</Button>
      </form>
    </Form>
  )
}
