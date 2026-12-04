<script setup lang="ts">
  /**
   * Renders a plain string with light inline Markdown:
   * `code`, **bold** and [links](url). External links open in a new tab.
   * Used by the reference tables and the changelog page.
   */
  interface Props {
    text: string;
  }
  const props = defineProps<Props>();

  type Part
    = | { type: "text"; value: string }
      | { type: "code"; value: string }
      | { type: "bold"; value: string }
      | { type: "link"; value: string; href: string };

  const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

  const parts = computed<Part[]>(() => {
    const result: Part[] = [];
    let last = 0;

    for (const match of props.text.matchAll(pattern)) {
      if (match.index > last) result.push({ type: "text", value: props.text.slice(last, match.index) });

      if (match[1] !== undefined) result.push({ type: "code", value: match[1] });
      else if (match[2] === undefined) {
        result.push({ type: "link", value: match[3]!, href: match[4]! });
      } else {
        result.push({ type: "bold", value: match[2] });
      }

      last = match.index + match[0].length;
    }

    if (last < props.text.length) result.push({ type: "text", value: props.text.slice(last) });
    return result;
  });

  const isExternal = (href: string) => /^https?:\/\//.test(href);
</script>

<template>
  <span>
    <template v-for="(part, i) in parts" :key="i">
      <code v-if="part.type === 'code'">{{ part.value }}</code>
      <strong v-else-if="part.type === 'bold'">{{ part.value }}</strong>

      <a
        v-else-if="part.type === 'link'"
        :href="part.href"
        :rel="isExternal(part.href) ? 'noopener' : undefined"
        :target="isExternal(part.href) ? '_blank' : undefined"
      >{{ part.value }}</a>

      <template v-else>{{ part.value }}</template>
    </template>
  </span>
</template>
