import {useTranslation} from 'react-i18next';

export enum LanguageType {
  ENGLISH = 'en',
  SPANISH = 'sp',
}
export const useTranslate = () => {
  const {t, i18n} = useTranslation();
  const changeLanguage = async (lngKey: LanguageType) => {
    await i18n.changeLanguage(lngKey);
  };

  const translate = (text: string) => {
    return t(text);
  };
  return {changeLanguage, translate};
};
