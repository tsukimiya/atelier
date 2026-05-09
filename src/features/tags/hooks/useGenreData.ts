import { useMemo } from 'react'
import { getMergedGenres, isGenreCustom } from '@atelier/data'
import { usePluginStore } from '@/features/plugins/store/pluginStore'
import { useGenreManagerStore } from '@/features/genre-manager/store/genreManagerStore'

export function useGenreData() {
  const customGenres = useGenreManagerStore(s => s.customGenres)
  const deletedIds = useGenreManagerStore(s => s.deletedStaticGenreIds)
  const mergedGenres = usePluginStore(s => s.mergedGenres)
  return useMemo(() => ({
    genres: getMergedGenres(mergedGenres, customGenres, deletedIds),
    isCustom: (id: string) => isGenreCustom(id, customGenres)
  }), [mergedGenres, customGenres, deletedIds])
}
