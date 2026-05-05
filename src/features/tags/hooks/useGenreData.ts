import { useMemo } from 'react'
import { type GenreData } from '@/shared/types/tags'
import { useGenreManagerStore } from '@/features/genre-manager/store/genreManagerStore'
import { getMergedGenres, isGenreCustom } from '@/features/genre-manager/lib/mergeGenreData'

import casualData from '@/data/genres/casual.json'
import chinaData from '@/data/genres/china.json'
import cosplayData from '@/data/genres/cosplay.json'
import dressData from '@/data/genres/dress.json'
import gothData from '@/data/genres/goth.json'
import gyaruData from '@/data/genres/gyaru.json'
import idolData from '@/data/genres/idol.json'
import jiraiData from '@/data/genres/jirai.json'
import maidData from '@/data/genres/maid.json'
import mechaData from '@/data/genres/mecha.json'
import mikoData from '@/data/genres/miko.json'
import nunData from '@/data/genres/nun.json'
import nurseData from '@/data/genres/nurse.json'
import occupationData from '@/data/genres/occupation.json'
import olData from '@/data/genres/ol.json'
import princessData from '@/data/genres/princess.json'
import rpgData from '@/data/genres/rpg.json'
import schoolData from '@/data/genres/school.json'
import shibuyaData from '@/data/genres/shibuya.json'
import swimsuitData from '@/data/genres/swimsuit.json'
import wafukuData from '@/data/genres/wafuku.json'

const GENRE_LIST: GenreData[] = [
  casualData,
  chinaData,
  cosplayData,
  dressData,
  gothData,
  gyaruData,
  idolData,
  jiraiData,
  maidData,
  mechaData,
  mikoData,
  nunData,
  nurseData,
  occupationData,
  olData,
  princessData,
  rpgData,
  schoolData,
  shibuyaData,
  swimsuitData,
  wafukuData,
]

export function useGenreData() {
  const customGenres = useGenreManagerStore(s => s.customGenres)
  const deletedIds = useGenreManagerStore(s => s.deletedStaticGenreIds)
  return useMemo(() => ({
    genres: getMergedGenres(GENRE_LIST, customGenres, deletedIds),
    isCustom: (id: string) => isGenreCustom(id, customGenres)
  }), [customGenres, deletedIds])
}