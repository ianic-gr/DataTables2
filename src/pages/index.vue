<script setup lang="ts">
  import { docsNav } from "@/docs/nav";
  import {
    installSnippet,
    nuxtConfigSnippet,
    nuxtDedupeSnippet,
    nuxtI18nSnippet,
    nuxtInstallSnippet,
    nuxtPluginSnippet,
    nuxtUsageSnippet,
    nuxtVuetifySnippet,
    setupSnippet,
  } from "@/docs/snippets";
  import carsCode from "@/examples/data/cars.ts?raw";
  import QuickStart from "@/examples/intro/QuickStart.vue";
  import quickStartCode from "@/examples/intro/QuickStart.vue?raw";

  const features = [
    ["mdi-magnify", "Search", "Debounced global search box."],
    ["mdi-filter-variant", "Advanced filters", "Per-column fields: text, select, number, comparison, date range or your own component."],
    ["mdi-filter-check-outline", "Hard filters", "Preset filter chips that can be toggled."],
    ["mdi-view-column-outline", "Column manager", "Show, hide and drag-reorder columns."],
    ["mdi-tray-arrow-down", "Export & print", "Excel, CSV, PDF and print."],
    ["mdi-palette-outline", "Custom cells", "VNodes, components and ready-made renderers."],
    ["mdi-content-save-outline", "Persisted state", "Search, filters, columns, sorting and paging per table."],
    ["mdi-translate", "i18n", "English, Greek, German and Portuguese included."],
  ];

  const requirements = [
    ["`vue`", "^3.5", "Framework"],
    ["`vuetify`", "^4", "All UI (uses `VDateInput` and `VNumberInput` too)"],
    ["`pinia`", "^4", "Per-table state store"],
    ["`vue-i18n`", "^11", "All labels go through `$t(\"$datatables.*\")`"],
    ["`moment`", "^2", "Date filter formatting"],
    ["`@vueuse/core`", "^15", "Composables"],
  ];

  const pages = docsNav.flatMap((group) => group.items).filter((item) => item.to !== "/");
</script>

<template>
  <DocsPage
    lead="A Vue 3 + Vuetify plugin that wraps `v-data-table`, `v-data-table-server` and `v-data-table-virtual` in one `<DataTable>` component, and adds search, filters, column management, export and persisted state."
    title="Datatables 2"
  >
    <v-row class="mb-4" density="compact">
      <v-col
        v-for="[icon, title, text] in features"
        :key="title"
        cols="12"
        lg="3"
        sm="6"
      >
        <v-card border class="h-100" flat rounded="lg">
          <v-card-item :prepend-icon="icon" :title="title" />
          <v-card-text class="text-body-2">{{ text }}</v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-alert
      class="mb-6"
      color="deep-purple"
      icon="mdi-bug-outline"
      title="How to use these pages"
      variant="tonal"
    >
      Every example below is the real component running. Use <strong>Code</strong> to see its source,
      <strong>Debug</strong> to open its log, store state and localStorage entry, and <strong>Remount</strong> to start it
      again from its saved state. The <strong>Debug</strong> switch in the top bar opens every debug panel, the
      language picker changes the table language everywhere, and the theme button (sun / moon icon) switches between light, dark and your system theme.
    </v-alert>

    <h2 id="requirements">Requirements</h2>
    <p>The host app provides these packages. They are not bundled, so they are shared with your app:</p>
    <DocsPropsTable :headers="['Package', 'Version', 'Why']" :rows="requirements" />

    <h2 id="installation">Installation</h2>
    <DocsCode :code="installSnippet" label="terminal" />

    <h2 id="setup">Setup in a host app</h2>
    <p>This registers a global, lazily loaded <code>&lt;DataTable&gt;</code> component.</p>
    <DocsCode :code="setupSnippet" label="main.ts" />

    <v-alert class="mt-4" density="compact" type="info" variant="tonal">
      Already using vue-i18n? Merge the <code>$datatables</code> block into your existing messages. Don't create a second i18n instance.
    </v-alert>

    <h2 id="nuxt">Nuxt integration</h2>

    <p>
      The same packages, wired through Nuxt modules and plugins. The table keeps its state in <code>localStorage</code> and only
      renders after it mounts in the browser, so register the plugin <strong>client-side</strong> and put tables inside
      <code>&lt;ClientOnly&gt;</code>. The rest of the page, including data fetching, can still render on the server.
    </p>

    <h3 class="text-subtitle-1 font-weight-bold mt-6 mb-2">1. Install</h3>
    <DocsCode :code="nuxtInstallSnippet" label="terminal" />

    <h3 class="text-subtitle-1 font-weight-bold mt-6 mb-2">2. Configure Nuxt</h3>
    <p>Pinia and vue-i18n come from their Nuxt modules. Load the icon and table styles globally.</p>
    <DocsCode :code="nuxtConfigSnippet" label="nuxt.config.ts" />

    <h3 class="text-subtitle-1 font-weight-bold mt-6 mb-2">3. Add the table translations</h3>

    <p>
      Use the i18n instance <code>@nuxtjs/i18n</code> creates; don't create a second one. Merge <code>$datatables</code> into your own
      messages if you already have some.
    </p>

    <DocsCode :code="nuxtI18nSnippet" label="i18n/i18n.config.ts" />

    <h3 class="text-subtitle-1 font-weight-bold mt-6 mb-2">4. Register Vuetify and the table</h3>

    <p>
      Skip the Vuetify plugin if you already use one (or <code>vuetify-nuxt-module</code>). Plugins whose file name ends in
      <code>.client</code> only run in the browser.
    </p>

    <DocsCode class="mb-4" :code="nuxtVuetifySnippet" label="plugins/vuetify.ts" />
    <DocsCode :code="nuxtPluginSnippet" label="plugins/datatables.client.ts" />

    <h3 class="text-subtitle-1 font-weight-bold mt-6 mb-2">5. Use it in a page</h3>
    <DocsCode :code="nuxtUsageSnippet" label="pages/users.vue" />

    <v-alert class="mt-4" density="compact" type="info" variant="tonal">
      <code>&lt;DataTable&gt;</code> is only registered in the browser. Outside <code>&lt;ClientOnly&gt;</code> the server render
      warns that it cannot resolve the component, and the page may show a hydration mismatch.
    </v-alert>

    <h3 class="text-subtitle-1 font-weight-bold mt-6 mb-2">Testing a linked build</h3>
    <p>When the package is <code>npm link</code>-ed into a Nuxt app, make sure only one copy of the shared libraries loads:</p>
    <DocsCode :code="nuxtDedupeSnippet" label="nuxt.config.ts" />

    <h2 id="quick-start">Quick start</h2>

    <DocsExample
      :code="quickStartCode"
      :component="QuickStart"
      file-name="QuickStart.vue"
      :files="[{ label: 'data/cars.ts', code: carsCode }]"
      table-id="docs-quick-start"
      title="Quick start"
    >
      <p>
        <code>id</code> is <strong>required</strong> and must be <strong>unique and stable</strong>: it is the key for persisted state
        and the export filename. <code>v-model</code> holds the selected rows (selection is on by default).
      </p>
    </DocsExample>

    <h2 id="pages">All pages</h2>

    <v-row density="compact">
      <v-col
        v-for="page in pages"
        :key="page.to"
        cols="12"
        md="4"
        sm="6"
      >
        <v-card
          :prepend-icon="page.icon"
          rounded="lg"
          :title="page.title"
          :to="page.to"
          variant="tonal"
        />
      </v-col>
    </v-row>
  </DocsPage>
</template>
