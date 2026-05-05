import { useTagStore } from '../store/tagStore'

export function useTagSelection() {
  const store = useTagStore()
  return {
    selectedGenre: store.selectedGenre,
    selectedTags: store.selectedTags,
    tagWeights: store.tagWeights,
    toggleTag: store.toggleTag,
    setTagWeight: store.setTagWeight,
    clearCategory: store.clearCategory,
    clearAll: store.clearAll,
    searchFilter: store.searchFilter,
    setSearchFilter: store.setSearchFilter,
    showSelectedOnly: store.showSelectedOnly,
    setShowSelectedOnly: store.setShowSelectedOnly,
  }
}