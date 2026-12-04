/**
 * main.ts
 *
 * Bootstraps Vuetify and other plugins then mounts the App`
 */

// Composables
import { createApp } from "vue";

// Plugins
import { registerPlugins } from "@/plugins";

// Components
import App from "./App.vue";
import i18n from "./i18n";

const app = createApp(App);

registerPlugins(app);

app.use(i18n).mount("#app");
