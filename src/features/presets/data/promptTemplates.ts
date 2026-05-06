export interface PromptTemplate {
  id: string
  nameJa: string
  nameEn: string
  prompt: string
  negativePrompt: string
}

export const promptTemplates: PromptTemplate[] = [
  {
    id: crypto.randomUUID(),
    nameJa: 'Lazy NSFW / Saigado Horosuke',
    nameEn: 'Lazy NSFW / Saigado Horosuke',
    prompt:
      'lazypos, lazynsfw,(explicit:1.2),(nsfw:1.2),(best quality:1.5),(amazing quality:1.4),(very aesthetic:1.4),(high resolution:1.5),(ultra-detailed:1.5),(absurdres:1.3),(intricate:1.4),(extremely detaild:1.4),(extremely detailed anime game cg:1.5),(extremely detailed anime screencap:1.4),highres,(saigado,horosuke)',
    negativePrompt: '',
  },
  {
    id: crypto.randomUUID(),
    nameJa: 'Explicit VN CG / Horror Gloss',
    nameEn: 'Explicit VN CG / Horror Gloss',
    prompt:
      '(explicit:1.3),(nsfw:1.2),masterpiece,best quality,ultra-detailed,intricate details,highly detailed,8k resolution,sharp focus,depth of field,chromatic aberration,cinematic lighting,dramatic shadows,wet skin,glossy skin,visual_novel,cg,guro,ryona,anime_style,highres,(uousa-ou,Haoni,butcha-u)',
    negativePrompt: '',
  },
  {
    id: crypto.randomUUID(),
    nameJa: 'Sensitive Newest Quality',
    nameEn: 'Sensitive Newest Quality',
    prompt:
      '(masterpiece:1.4),(best quality:1.5),(sensitive:1.2),(amazing quality:1.4),(very aesthetic:1.4),(high resolution:1.5),(ultra-detailed:1.5),(absurdres:1.3),(intricate:1.4),(extremely detaild:1.4),(extremely detailed anime game cg:1.5),(extremely detailed anime screencap:1.4),(newest:1.3)',
    negativePrompt: '',
  },
  {
    id: crypto.randomUUID(),
    nameJa: 'Lazypos Quality Base',
    nameEn: 'Lazypos Quality Base',
    prompt:
      'lazypos,(best quality:1.5),(amazing quality:1.4),(very aesthetic:1.4),(high resolution:1.5),(ultra-detailed:1.5),(absurdres:1.3),(intricate:1.4),(extremely detaild:1.4),(extremely detailed anime game cg:1.5),(extremely detailed anime screencap:1.4),highres,',
    negativePrompt: '',
  },
]
