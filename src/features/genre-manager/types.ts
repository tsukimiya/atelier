import type { GenreData, TagItem } from "@/shared/types/tags";

export interface GenreManagerState {
  // Data
  version: number;
  customGenres: Record<string, GenreData>;
  deletedStaticGenreIds: string[];
  customCommonTags: Record<string, TagItem[]>;
  deletedCommonCategories: string[];

  // UI
  selectedManageGenreId: string | null;
  selectedManageTab: "genre" | "common";

  // CRUD — Genre
  addGenre: (genre: GenreData) => void;
  updateGenre: (id: string, updates: Partial<GenreData>) => void;
  deleteGenre: (id: string) => void;
  resetGenre: (id: string) => void;

  // CRUD — Genre Tag
  addTag: (genreId: string, category: string, tag: TagItem) => void;
  updateTag: (
    genreId: string,
    category: string,
    tagIndex: number,
    tag: TagItem,
  ) => void;
  deleteTag: (genreId: string, category: string, tagIndex: number) => void;

  // CRUD — Common Tag
  addCommonTag: (category: string, tag: TagItem) => void;
  updateCommonTag: (
    category: string,
    tagIndex: number,
    tag: TagItem,
  ) => void;
  deleteCommonTag: (category: string, tagIndex: number) => void;
  resetCommonCategory: (category: string) => void;

  // Import / Export / Reset
  exportCustomData: () => string;
  importCustomData: (json: string) => void;
  resetAll: () => void;

  // UI actions
  selectManageGenre: (id: string | null) => void;
  setManageTab: (tab: "genre" | "common") => void;
}
