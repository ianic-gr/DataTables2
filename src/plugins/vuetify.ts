/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com`
 */

// Styles
import "@mdi/font/css/materialdesignicons.css";
import "vuetify/styles";

// Composables
import { createVuetify } from "vuetify";

import { de, el, en, pt } from "vuetify/locale";

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  theme: {
    // Docs app: start with the saved choice of the theme switch (src/layouts/default.vue)
    // to avoid a flash of the wrong theme. "system" follows the OS setting.
    defaultTheme: localStorage.getItem("docs-theme") ?? "system",
  },
  locale: {
    // Kept in sync with the vue-i18n locale by src/layouts/default.vue
    locale: "en",
    fallback: "en",
    messages: { de, el, en, pt },
  },
});
