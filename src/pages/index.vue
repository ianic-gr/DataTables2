<script setup lang="ts">
  import { docsNavFlat, repoUrl } from "@/docs/nav";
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
  import { version } from "@/docs/version";
  import carsCode from "@/examples/data/cars.ts?raw";
  import QuickStart from "@/examples/intro/QuickStart.vue";
  import quickStartCode from "@/examples/intro/QuickStart.vue?raw";

  const features = [
    ["mdi-magnify", "Search", "Debounced global search box."],
    ["mdi-filter-variant", "Advanced filters", "Per-column fields: text, select, number, comparison, date range or your own component."],
    ["mdi-filter-check-outline", "Hard filters", "Preset filter chips that can be toggled."],
    ["mdi-view-column-outline", "Column manager", "Show, hide (one by one or all at once) and drag-reorder columns."],
    ["mdi-tray-arrow-down", "Export & print", "Excel, CSV, PDF and print."],
    ["mdi-palette-outline", "Custom cells", "VNodes, components and ready-made renderers."],
    ["mdi-content-save-outline", "Persisted state", "Search, filters, columns, sorting and paging per table."],
    ["mdi-translate", "i18n", "English, Greek, German and Portuguese included."],
  ];

  const requirements = [
    ["`vue`", "^3.5", "Framework"],
    ["`vuetify`", "^4", "All UI (uses `VDateInput` and `VNumberInput` too)"],
    ["`pinia`", "^3 or ^4", "Per-table state store"],
    ["`vue-i18n`", "^11", "All labels go through `$t(\"$datatables.*\")`"],
    ["`@mdi/font`", "^7 (optional)", "The default icons are `mdi-*` names"],
    ["`vue-router`", "^4 or ^5 (optional)", "Only for the `DTLink` / `DTButton` renderers with a `to` prop"],
  ];

  const pages = docsNavFlat.filter((item) => item.to !== "/");
</script>

<template>
  <DocsPage
    lead="A Vue 3 + Vuetify plugin that wraps `v-data-table`, `v-data-table-server` and `v-data-table-virtual` in one `<DataTable>` component, and adds search, filters, column management, export and persisted state."
    :tags="[`v${version}`, 'Vue 3', 'Vuetify 4', 'TypeScript']"
    title="DataTables 2"
  >
    <div class="d-flex flex-wrap ga-3 mb-8">
      <v-btn
        append-icon="mdi-arrow-right"
        color="primary"
        rounded="lg"
        size="large"
        to="#installation"
      >
        Get started
      </v-btn>

      <v-btn
        prepend-icon="mdi-play-circle-outline"
        rounded="lg"
        size="large"
        to="/playground"
        variant="tonal"
      >
        Open the playground
      </v-btn>

      <v-btn
        :href="repoUrl"
        prepend-icon="mdi-github"
        rounded="lg"
        size="large"
        target="_blank"
        variant="text"
      >
        GitHub
      </v-btn>
    </div>

    <DocsHeading id="features">Features</DocsHeading>

    <v-row>
      <v-col
        v-for="[icon, title, text] in features"
        :key="title"
        cols="12"
        md="3"
        sm="6"
      >
        <v-card class="pa-4 h-100 docs-pager" rounded="lg" variant="outlined">
          <v-avatar class="mb-3" color="primary" rounded="lg" variant="tonal">
            <v-icon :icon="icon" />
          </v-avatar>

          <div class="text-title-medium font-weight-bold mb-1">{{ title }}</div>
          <div class="text-body-medium text-medium-emphasis">{{ text }}</div>
        </v-card>
      </v-col>
    </v-row>

    <DocsAlert title="How to use these pages" type="tip">
      Every example is the real component running. Use the toolbar of an example to view its <strong>source</strong>
      (<v-icon icon="mdi-code-tags" size="small" />), open its <strong>debug panel</strong>
      (<v-icon icon="mdi-bug-outline" size="small" />) with its log, store state and localStorage entry, or
      <strong>remount</strong> it (<v-icon icon="mdi-refresh" size="small" />) from its saved state. The theme button (sun / moon
      icon) switches between light and dark; <strong>Settings</strong> (<v-icon icon="mdi-cog-outline" size="small" />) has the
      system theme, the table language and a switch that opens every debug panel. Press <kbd>Ctrl K</kbd> to search.
    </DocsAlert>

    <DocsHeading id="requirements">Requirements</DocsHeading>
    <p>The host app installs these packages (<code>peerDependencies</code>). They are not bundled, so they are shared with your app. Other dependencies, such as <code>moment</code>, <code>lodash</code>, <code>xlsx</code> and <code>jspdf</code>, are installed with the plugin.</p>
    <DocsPropsTable :headers="['Package', 'Version', 'Why']" :rows="requirements" />

    <DocsHeading id="installation">Installation</DocsHeading>
    <DocsCode :code="installSnippet" label="terminal" />

    <DocsHeading id="setup">Setup in a host app</DocsHeading>
    <p>This registers a global, lazily loaded <code>&lt;DataTable&gt;</code> component.</p>
    <DocsCode :code="setupSnippet" label="main.ts" />

    <DocsAlert type="info">
      Already using vue-i18n? Merge the <code>$datatables</code> block into your existing messages. Don't create a second i18n instance.
    </DocsAlert>

    <DocsHeading id="nuxt">Nuxt integration</DocsHeading>

    <p>
      The same packages, wired through Nuxt modules and plugins. The table keeps its state in <code>localStorage</code> and only
      renders after it mounts in the browser, so register the plugin <strong>client-side</strong> and put tables inside
      <code>&lt;ClientOnly&gt;</code>. The rest of the page, including data fetching, can still render on the server.
    </p>

    <DocsHeading :level="3">1. Install</DocsHeading>
    <DocsCode :code="nuxtInstallSnippet" label="terminal" />

    <DocsHeading :level="3">2. Configure Nuxt</DocsHeading>
    <p>Pinia and vue-i18n come from their Nuxt modules. Load the icon and table styles globally.</p>
    <DocsCode :code="nuxtConfigSnippet" label="nuxt.config.ts" />

    <DocsHeading :level="3">3. Add the table translations</DocsHeading>

    <p>
      Use the i18n instance <code>@nuxtjs/i18n</code> creates; don't create a second one. Merge <code>$datatables</code> into your own
      messages if you already have some.
    </p>

    <DocsCode :code="nuxtI18nSnippet" label="i18n/i18n.config.ts" />

    <DocsHeading :level="3">4. Register Vuetify and the table</DocsHeading>

    <p>
      Skip the Vuetify plugin if you already use one (or <code>vuetify-nuxt-module</code>). Plugins whose file name ends in
      <code>.client</code> only run in the browser.
    </p>

    <DocsCode class="mb-4" :code="nuxtVuetifySnippet" label="plugins/vuetify.ts" />
    <DocsCode :code="nuxtPluginSnippet" label="plugins/datatables.client.ts" />

    <DocsHeading :level="3">5. Use it in a page</DocsHeading>
    <DocsCode :code="nuxtUsageSnippet" label="pages/users.vue" />

    <DocsAlert type="info">
      <code>&lt;DataTable&gt;</code> is only registered in the browser. Outside <code>&lt;ClientOnly&gt;</code> the server render
      warns that it cannot resolve the component, and the page may show a hydration mismatch.
    </DocsAlert>

    <DocsHeading :level="3">Testing a linked build</DocsHeading>
    <p>When the package is <code>npm link</code>-ed into a Nuxt app, make sure only one copy of the shared libraries loads:</p>
    <DocsCode :code="nuxtDedupeSnippet" label="nuxt.config.ts" />

    <DocsHeading id="quick-start">Quick start</DocsHeading>

    <DocsExample
      :code="quickStartCode"
      :component="QuickStart"
      file-name="QuickStart.vue"
      :files="[{ label: 'data/cars.ts', code: carsCode }]"
      table-id="docs-quick-start"
      title="A basic table"
    >
      <p>
        <code>id</code> is <strong>required</strong> and must be <strong>unique and stable</strong>: it is the key for persisted state
        and the export filename. <code>v-model</code> holds the selected rows (selection is on by default).
      </p>
    </DocsExample>

    <DocsHeading id="pages">All pages</DocsHeading>

    <v-row density="compact">
      <v-col
        v-for="page in pages"
        :key="page.to"
        cols="12"
        md="4"
        sm="6"
      >
        <v-card
          class="pa-4 h-100 docs-pager"
          rounded="lg"
          :to="page.to"
          variant="outlined"
        >
          <div class="d-flex align-center ga-3">
            <v-avatar color="primary" rounded="lg" size="36" variant="tonal">
              <v-icon :icon="page.icon" size="20" />
            </v-avatar>

            <div>
              <div class="text-title-small font-weight-bold">{{ page.title }}</div>
              <div class="text-body-small text-medium-emphasis">{{ page.group }}</div>
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </DocsPage>
</template>
