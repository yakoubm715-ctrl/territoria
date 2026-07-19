/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { translations } from "./translations";

// Restructure our custom TranslationDictionary format into standard i18next resources
const resources = {
  fr: {
    translation: translations.fr,
  },
  ar: {
    translation: translations.ar,
  },
  en: {
    translation: translations.en,
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "fr", // default selected language
    fallbackLng: "fr",
    interpolation: {
      escapeValue: false, // React already safeguards against XSS
    },
  });

export default i18n;
