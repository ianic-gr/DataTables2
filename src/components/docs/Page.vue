<script setup lang="ts">
  /**
   * Page shell: title, lead paragraph, content, and links to the previous/next page.
   */
  import { docsNav } from "@/docs/nav";

  interface Props {
    title: string;
    lead?: string;
  }
  defineProps<Props>();

  const route = useRoute();

  const flatNav = docsNav.flatMap((group) => group.items);
  const index = computed(() => flatNav.findIndex((item) => item.to === route.path));
  const previous = computed(() => (index.value > 0 ? flatNav[index.value - 1] : undefined));
  const next = computed(() => (index.value >= 0 ? flatNav[index.value + 1] : undefined));
</script>

<template>
  <article class="docs-page">
    <h1>{{ title }}</h1>

    <p v-if="lead" class="text-body-1 text-medium-emphasis mb-8">
      <DocsText :text="lead" />
    </p>

    <slot />

    <v-divider class="my-8" />

    <div class="d-flex ga-4">
      <v-btn
        v-if="previous"
        class="text-none"
        prepend-icon="mdi-arrow-left"
        :to="previous.to"
        variant="text"
      >
        {{ previous.title }}
      </v-btn>

      <v-spacer />

      <v-btn
        v-if="next"
        append-icon="mdi-arrow-right"
        class="text-none"
        :to="next.to"
        variant="text"
      >
        {{ next.title }}
      </v-btn>
    </div>
  </article>
</template>
