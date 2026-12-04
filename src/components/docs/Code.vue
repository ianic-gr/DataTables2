<script setup lang="ts">
  import { useClipboard } from "@vueuse/core";

  interface Props {
    code: string;
    /** Label shown above the code, e.g. a file name or language. */
    label?: string;
    maxHeight?: string;
  }
  const props = withDefaults(defineProps<Props>(), {
    label: "",
    maxHeight: "600px",
  });

  const { copy, copied } = useClipboard({ legacy: true });
</script>

<template>
  <div class="docs-code">
    <div class="docs-code__bar">
      <span class="docs-code__label">{{ label }}</span>

      <v-btn
        :icon="copied ? 'mdi-check' : 'mdi-content-copy'"
        size="x-small"
        :title="copied ? 'Copied' : 'Copy'"
        variant="text"
        @click="copy(props.code)"
      />
    </div>

    <pre :style="{ maxHeight }"><code>{{ code.trim() }}</code></pre>
  </div>
</template>

<style scoped>
.docs-code {
  border-radius: 8px;
  overflow: hidden;
  background: #1e1e2e;
  color: #e4e4ef;
}

.docs-code__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 4px 2px 12px;
  background: #2a2a3c;
  color: #a6a6c0;
  font-size: 12px;
}

.docs-code__label {
  font-family: "Roboto Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
}

pre {
  margin: 0;
  padding: 12px 16px;
  overflow: auto;
  font-size: 13px;
  line-height: 1.55;
  font-family: "Roboto Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
  tab-size: 2;
}
</style>
