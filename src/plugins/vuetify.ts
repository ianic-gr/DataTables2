/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com`
 */

// Composables
import { createVuetify } from "vuetify";
import { de, el, en, pt } from "vuetify/locale";

// Styles
import "@mdi/font/css/materialdesignicons.css";
import "vuetify/styles";

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  theme: {
    // Docs app: start with the saved choice of the theme switch (src/components/docs/Settings.vue)
    // to avoid a flash of the wrong theme. "system" follows the OS setting.
    defaultTheme: localStorage.getItem("docs-theme") ?? "system",
    themes: {
      light: {
        colors: {
          "primary": "#1867C0",
          "secondary": "#5CBBF6",
          "background": "#FFFFFF",
          "surface": "#FFFFFF",
          "surface-light": "#F5F7FA",
        },
      },
      dark: {
        colors: {
          "primary": "#2196F3",
          "secondary": "#54B6B2",
          "background": "#121212",
          "surface": "#181818",
          "surface-light": "#222428",
          // Thumb of the switches; Vuetify's dark default is lavender
          "surface-bright": "#E0E0E0",
        },
      },
    },
  },
  locale: {
    // Kept in sync with the vue-i18n locale by src/layouts/default.vue
    locale: "en",
    fallback: "en",
    messages: { de, el, en, pt },
  },
});
