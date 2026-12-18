<script setup lang="ts">
  /** Settings drawer of the docs app: theme, table language, debug panels and saved table state. */
  import { storeToRefs } from "pinia";
  import { useI18n } from "vue-i18n";
  import { removeAllTableStates } from "@/docs/tableStorage";
  import { useDatatablesStore } from "@/stores/DatatablesStore";
  import { useDocsStore } from "@/stores/docsStore";

  const open = defineModel<boolean>({ default: false });

  const docsStore = useDocsStore();
  const { theme, debug } = storeToRefs(docsStore);
  const { locale } = useI18n({ useScope: "global" });
  const datatablesStore = useDatatablesStore();

  const clearDialog = ref(false);

  const themes = [
    { value: "light", icon: "mdi-white-balance-sunny", title: "Light" },
    { value: "dark", icon: "mdi-weather-night", title: "Dark" },
    { value: "system", icon: "mdi-desktop-tower-monitor", title: "System" },
  ];

  const locales = [
    { value: "en", title: "English" },
    { value: "el", title: "Ελληνικά" },
    { value: "de", title: "Deutsch" },
    { value: "pt", title: "Português" },
  ];

  const mountedTables = computed(() => datatablesStore.tables.map((table) => table.id));

  const clearAllState = () => {
    removeAllTableStates();
    window.location.reload();
  };
</script>

<template>
  <v-navigation-drawer
    v-model="open"
    location="right"
    :order="-1"
    temporary
    width="340"
  >
    <v-toolbar color="transparent" density="comfortable">
      <v-toolbar-title class="text-title-medium font-weight-bold">
        <v-icon class="me-2" icon="mdi-cog-outline" />Settings
      </v-toolbar-title>

      <v-btn icon="mdi-close" variant="text" @click="open = false" />
    </v-toolbar>

    <v-divider />

    <div class="pa-4">
      <div class="text-label-small text-uppercase docs-overline">Theme</div>

      <v-btn-toggle
        v-model="theme"
        class="w-100"
        color="primary"
        divided
        mandatory
        rounded="lg"
        variant="outlined"
      >
        <v-btn
          v-for="item in themes"
          :key="item.value"
          class="flex-grow-1"
          :prepend-icon="item.icon"
          :value="item.value"
        >
          {{ item.title }}
        </v-btn>
      </v-btn-toggle>

      <div class="text-label-small text-uppercase docs-overline mt-6">Examples</div>

      <v-switch
        v-model="debug"
        color="primary"
        density="compact"
        hide-details
        inset
        label="Open debug panels"
      />

      <p class="text-body-small text-medium-emphasis mt-1">
        Opens the debug panel of every example. <router-link to="/debugging">About debugging</router-link>
      </p>

      <v-select
        v-model="locale"
        class="mt-4"
        density="comfortable"
        hint="Table strings (vue-i18n global locale) and Vuetify's own strings, such as pagination and date pickers."
        :items="locales"
        label="Table language"
        persistent-hint
        prepend-inner-icon="mdi-translate"
        variant="outlined"
      />

      <div class="text-label-small text-uppercase docs-overline mt-6">Mounted tables</div>

      <div v-if="mountedTables.length > 0" class="d-flex flex-wrap ga-1">
        <v-chip
          v-for="id in mountedTables"
          :key="id"
          class="docs-mono"
          label
          size="small"
        >
          #{{ id }}
        </v-chip>
      </div>

      <p v-else class="text-body-small text-medium-emphasis">No &lt;DataTable&gt; on this page.</p>

      <v-btn
        block
        class="mt-8"
        color="error"
        prepend-icon="mdi-eraser-variant"
        variant="tonal"
        @click="clearDialog = true"
      >
        Clear saved state of all tables
      </v-btn>
    </div>
  </v-navigation-drawer>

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
</template>
