<script setup lang="ts">
  import { useLocalStorage } from "@vueuse/core";
  import { useI18n } from "vue-i18n";
  import { useDisplay, useLocale, useTheme } from "vuetify";
  import { docsNav } from "@/docs/nav";
  import { removeAllTableStates } from "@/docs/tableStorage";
  import { version } from "@/docs/version";
  import { useDocsStore } from "@/stores/docsStore";

  const docsStore = useDocsStore();
  const { locale } = useI18n();
  const { mdAndUp } = useDisplay();
  const { current: vuetifyLocale } = useLocale();

  // The table strings follow vue-i18n; Vuetify's own strings (pagination, date picker) follow its locale
  watch(locale, (value) => (vuetifyLocale.value = value), { immediate: true });

  // Light, dark, or follow the OS. Saved for the next visit.
  type ThemeChoice = "light" | "dark" | "system";
  const theme = useTheme();
  const themeChoice = useLocalStorage<ThemeChoice>("docs-theme", "system");
  watch(themeChoice, (value) => theme.change(value), { immediate: true });

  const themes: Array<{ value: ThemeChoice; icon: string; title: string }> = [
    { value: "light", icon: "mdi-white-balance-sunny", title: "Light" },
    { value: "dark", icon: "mdi-weather-night", title: "Dark" },
    { value: "system", icon: "mdi-theme-light-dark", title: "System" },
  ];
  const currentTheme = computed(() => themes.find((item) => item.value === themeChoice.value) ?? themes[2]!);
  // v-list selection is an array
  const themeSelection = computed({
    get: () => [themeChoice.value],
    set: (value: ThemeChoice[]) => value[0] && (themeChoice.value = value[0]),
  });

  const drawer = ref<boolean | null>(null);
  const navSearch = ref("");
  const clearDialog = ref(false);

  const locales = [
    { title: "English", value: "en" },
    { title: "Ελληνικά", value: "el" },
    { title: "Deutsch", value: "de" },
    { title: "Português", value: "pt" },
  ];

  const filteredNav = computed(() => {
    const query = navSearch.value.trim().toLowerCase();
    if (!query) return docsNav;

    return docsNav
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => `${group.title} ${item.title}`.toLowerCase().includes(query)),
      }))
      .filter((group) => group.items.length);
  });

  const clearAllState = () => {
    removeAllTableStates();
    window.location.reload();
  };
</script>

<template>
  <v-app>
    <v-app-bar border="b" flat>
      <v-app-bar-nav-icon v-if="!mdAndUp" @click="drawer = !drawer" />

      <v-app-bar-title>
        <router-link class="text-decoration-none text-high-emphasis" to="/">📃 Datatables 2</router-link>
        <span class="text-caption text-medium-emphasis ms-2">docs &amp; playground</span>
      </v-app-bar-title>

      <template #append>
        <v-select
          v-model="locale"
          class="me-2"
          density="compact"
          hide-details
          :items="locales"
          prepend-inner-icon="mdi-translate"
          style="width: 170px"
          title="Table language (vue-i18n global locale)"
          variant="outlined"
        />

        <v-menu location="bottom end">
          <template #activator="{ props: themeMenuProps }">
            <v-btn
              class="me-1"
              :icon="currentTheme.icon"
              :title="`Theme: ${currentTheme.title}`"
              variant="text"
              v-bind="themeMenuProps"
            />
          </template>

          <v-list v-model:selected="themeSelection" density="compact" mandatory slim>
            <v-list-item
              v-for="item in themes"
              :key="item.value"
              color="primary"
              :prepend-icon="item.icon"
              :title="item.title"
              :value="item.value"
            />
          </v-list>
        </v-menu>

        <v-switch
          v-model="docsStore.debug"
          class="me-2"
          color="deep-purple"
          density="compact"
          hide-details
          inset
          label="Debug"
          title="Open the debug panel of every example"
        />

        <v-menu location="bottom end">
          <template #activator="{ props: menuProps }">
            <v-btn icon="mdi-dots-vertical" variant="text" v-bind="menuProps" />
          </template>

          <v-list density="compact" slim>
            <v-list-item
              prepend-icon="mdi-eraser-variant"
              title="Clear saved state of all tables"
              @click="clearDialog = true"
            />

            <v-list-item prepend-icon="mdi-bug-outline" title="About debugging" to="/debugging" />
          </v-list>
        </v-menu>
      </template>
    </v-app-bar>

    <v-navigation-drawer v-model="drawer" :permanent="mdAndUp" width="270">
      <div class="pa-3">
        <v-text-field
          v-model="navSearch"
          clearable
          density="compact"
          flat
          hide-details
          placeholder="Search docs"
          prepend-inner-icon="mdi-magnify"
          rounded="lg"
          variant="solo-filled"
        />
      </div>

      <v-list density="compact" nav>
        <template v-for="group in filteredNav" :key="group.title">
          <v-list-subheader class="text-uppercase font-weight-bold">{{ group.title }}</v-list-subheader>

          <v-list-item
            v-for="item in group.items"
            :key="item.to"
            color="primary"
            exact
            :prepend-icon="item.icon"
            rounded="lg"
            :title="item.title"
            :to="item.to"
          />
        </template>

        <div v-if="filteredNav.length === 0" class="text-body-2 text-medium-emphasis pa-4">No page matches “{{ navSearch }}”.</div>
      </v-list>

      <template #append>
        <v-divider />

        <div class="d-flex align-center ga-2 pa-3">
          <v-chip
            color="primary"
            label
            prepend-icon="mdi-tag-outline"
            size="small"
            :title="`@ianicdev/datatables2 version ${version} (package.json)`"
            to="/changelog"
            variant="tonal"
          >
            v{{ version }}
          </v-chip>

          <router-link class="text-caption text-medium-emphasis" to="/changelog">Changelog</router-link>
        </div>
      </template>
    </v-navigation-drawer>

    <v-main class="docs-main">
      <v-container class="docs-content py-8" style="max-width: 1280px">
        <router-view />
      </v-container>
    </v-main>

    <v-dialog v-model="clearDialog" max-width="420">
      <v-card prepend-icon="mdi-eraser-variant" title="Clear saved state?">
        <v-card-text>
          Removes <code>datatables-state</code> and <code>datatables-state-v</code> from localStorage and reloads the page.
          Every table starts again from its defaults.
        </v-card-text>

        <v-card-actions>
          <v-btn class="text-none" text="Cancel" @click="clearDialog = false" />

          <v-btn
            class="text-none"
            color="error"
            text="Clear and reload"
            variant="flat"
            @click="clearAllState"
          />
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-app>
</template>

<style lang="scss">
// Slightly off the page colour in both themes, so the white/dark cards stand out
.docs-main {
  background: rgba(var(--v-theme-on-surface), 0.03);
}

.docs-content {
  h1 {
    font-size: 2rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
  }

  h2 {
    font-size: 1.4rem;
    font-weight: 600;
    margin: 2.5rem 0 0.75rem;
    scroll-margin-top: 80px;
  }

  .docs-example {
    scroll-margin-top: 80px;
  }
}

.docs-prose,
.docs-content {
  p {
    margin-bottom: 0.75rem;
    line-height: 1.65;
  }

  ul {
    margin: 0 0 0.75rem 1.5rem;
    line-height: 1.65;
  }

  :not(pre) > code {
    font-family: "Roboto Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.85em;
    padding: 0.1em 0.35em;
    border-radius: 4px;
    background: rgba(var(--v-theme-on-surface), 0.07);
  }
}
</style>
