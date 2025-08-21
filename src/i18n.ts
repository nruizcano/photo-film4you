import { createI18n } from 'vue-i18n'

import en from '@/locals/en.json'
import es from '@/locals/es.json'
import de from '@/locals/de.json'

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  fallbackLocale: 'en',
  messages: {
    en,
    es,
    de,
  },
})

export default i18n
