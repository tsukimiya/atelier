export interface TagItem {
  t: string;
  c?: string;
  q?: string;
  m?: string;
  w?: number;
}

export interface OutfitCategories {
  tops: TagItem[];
  inners: TagItem[];
  outers: TagItem[];
  bottoms: TagItem[];
  socks: TagItem[];
  shoes: TagItem[];
  acc: TagItem[];
  bra: TagItem[];
  pants: TagItem[];
}

export interface GenreData {
  id: string;
  name: string;
  nameJa: string;
  accent: string;
  tags: OutfitCategories;
}

export interface GenreTheme {
  id: string;
  a: string;
  b: string;
  rgb: string;
}

export interface CommonTagData {
  [category: string]: TagItem[] | string[];
}

export interface SamplerItem {
  name: string;
  aliases: string[];
  options?: Record<string, string>;
}

export interface SchedulerItem {
  name: string;
  label: string;
  default_rho?: number;
}

export interface PresetData {
  sampler: string;
  steps: number;
  cfg_scale: number;
  seed: number;
  batch_size: number;
  width: number;
  height: number;
}

export interface SelectionState {
  selectedGenre: string | null;
  selectedTags: Record<string, TagItem[]>;
  tagWeights: Record<string, number>;
  contentRating: string;
}
