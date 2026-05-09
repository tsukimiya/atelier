import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import en from './en.json'
import ja from './ja.json'
// カテゴリ名翻訳は @atelier/data パッケージから提供
import { ja as categoryJa, en as categoryEn } from '@atelier/data'

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: { ...en, ...categoryEn } },
      ja: { translation: { ...ja, ...categoryJa } },
    },
    fallbackLng: 'ja',
    detection: { order: ['localStorage', 'navigator'], caches: ['localStorage'] },
    interpolation: { escapeValue: false },
  })

export default i18n
