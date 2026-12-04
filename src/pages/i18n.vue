<script setup lang="ts">
  import { customLocaleSnippet } from "@/docs/snippets";
  import Locales from "@/examples/i18n/Locales.vue";
  import localesCode from "@/examples/i18n/Locales.vue?raw";
</script>

<template>
  <DocsPage
    lead="All strings come from `$datatables.*` in your vue-i18n instance, and the language follows `i18n.global.locale`. Bundled locales: `en`, `el`, `de`, `pt`."
    title="Internationalisation"
  >
    <DocsExample
      :code="localesCode"
      :component="Locales"
      file-name="Locales.vue"
      table-id="docs-i18n"
      title="Switching the locale"
    >
      Switch the language and open the filter dialog, the columns dialog or the ⋮ menu. The language picker in the top bar
      does the same for every page.
    </DocsExample>

    <h2 id="custom">Add a language or override strings</h2>
    <p>Provide the same keys under <code>$datatables</code>:</p>
    <DocsCode :code="customLocaleSnippet" label="i18n.ts" />

    <v-alert class="mt-4" density="compact" type="info" variant="tonal">
      The <code>locale</code> prop of <code>&lt;DataTable&gt;</code> is reserved and not read yet.
    </v-alert>
  </DocsPage>
</template>
