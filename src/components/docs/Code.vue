<script setup lang="ts">
  import { useClipboard } from "@vueuse/core";

  interface Props {
    code: string;
    /** File name shown in the header, e.g. `main.ts` or `terminal`. */
    label?: string;
    maxHeight?: string;
    /** Render without the rounded border (inside an example card). */
    flat?: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    label: "",
    maxHeight: "600px",
    flat: false,
  });

  const { copy, copied } = useClipboard({ legacy: true });
</script>

<template>
  <div class="docs-code" :class="{ 'docs-code--flat': flat }">
    <div v-if="label" class="docs-code__title text-body-small">
      <v-icon class="me-1" :icon="label === 'terminal' ? 'mdi-console' : 'mdi-file-code-outline'" size="14" />
      {{ label }}
    </div>

    <v-tooltip location="start" :text="copied ? 'Copied!' : 'Copy'">
      <template #activator="{ props: tooltipProps }">
        <v-btn
          v-bind="tooltipProps"
          class="docs-code__copy"
          density="comfortable"
          :icon="copied ? 'mdi-check' : 'mdi-content-copy'"
          size="small"
          variant="text"
          @click="copy(props.code.trim())"
        />
      </template>
    </v-tooltip>

    <pre :style="{ maxHeight }"><code>{{ code.trim() }}</code></pre>
  </div>
</template>
