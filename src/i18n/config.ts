import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { en } from './en';
import { sp } from './sp';
import { fr } from './fr';
import { gr } from './gr';
import { pl } from './pl';
import { tg } from './tg';
import { rs } from './rs';
import { pr } from './pr';
import { hc } from './hc';
import { md } from './md';
import { cn } from './cn';

i18n
  .use(initReactI18next)
  .init({
    lng: 'en',
    compatibilityJSON: 'v4',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    resources: {
      en: { translation: en.translation },
      es: { translation: sp.translation },
      fr: { translation: fr.translation },
      pt: { translation: pr.translation },
      ru: { translation: rs.translation },
      de: { translation: gr.translation },
      pl: { translation: pl.translation },
      tl: { translation: tg.translation },
      'zh-Hans': { translation: md.translation },
      'zh-Hant': { translation: cn.translation },
      ht: { translation: hc.translation },

    },
  });

export default i18n;
