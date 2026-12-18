<script setup lang="ts">
  /** A section heading with a "#" anchor. h2 and h3 are listed in the page's "Contents". */
  import { slugify } from "@/docs/utils";

  interface Props {
    level?: 1 | 2 | 3 | 4;
    id?: string;
  }

  const props = withDefaults(defineProps<Props>(), { level: 2, id: undefined });
  const slots = useSlots();

  const anchor = computed(() => {
    if (props.id) return props.id;

    const text = (slots.default?.() ?? [])
      .map((node) => (typeof node.children === "string" ? node.children : ""))
      .join(" ");

    return slugify(text);
  });
</script>

<template>
  <component
    :is="`h${level}`"
    :id="anchor"
    class="docs-heading"
    :class="`docs-heading--h${level}`"
    :data-toc="level > 1 && level < 4 ? level : undefined"
  >
    <a v-if="level > 1" aria-hidden="true" class="docs-heading__anchor" :href="`#${anchor}`">#</a>
    <slot />
  </component>
</template>
