import { createI18n } from "vue-i18n";
import { readStoredLocale } from "../lib/locale-names";
import en from "./locales/en.json";
import es from "./locales/es.json";

export const i18n = createI18n({
  legacy: false,
  // Game data + UI default to English; Spanish is opt-in (mhdb /es names).
  locale: readStoredLocale(),
  fallbackLocale: "en",
  messages: { en, es },
});
