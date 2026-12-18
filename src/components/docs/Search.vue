<script setup lang="ts">
  import { docsNav, docsNavFlat } from "@/docs/nav";

  const open = defineModel<boolean>({ default: false });

  const router = useRouter();
  const query = ref("");
  const active = ref(0);

  const results = computed(() => {
    const terms = query.value.toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return docsNavFlat;

    return docsNavFlat.filter((item) => {
      const haystack = `${item.title} ${item.group} ${item.keywords ?? ""}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  });

  const groupIcon = (group: string) => docsNav.find((navGroup) => navGroup.title === group)?.icon;

  watch(query, () => (active.value = 0));
  watch(open, (value) => {
    if (value) query.value = "";
  });

  const go = (to?: string) => {
    if (!to) return;
    open.value = false;
    router.push(to);
  };

  const onKeydown = (event: KeyboardEvent) => {
    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        active.value = Math.min(active.value + 1, results.value.length - 1);

        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        active.value = Math.max(active.value - 1, 0);

        break;
      }
      case "Enter": {
        go(results.value[active.value]?.to);

        break;
      }
    // No default
    }
  };
</script>

<template>
  <v-dialog
    v-model="open"
    max-width="600"
    location="top"
    class="mt-16"
    scrollable
  >
    <v-card rounded="lg">
      <v-text-field
        v-model="query"
        autofocus
        placeholder="Search the documentation…"
        prepend-inner-icon="mdi-magnify"
        variant="solo"
        flat
        hide-details
        @keydown="onKeydown"
      >
        <template #append-inner>
          <v-kbd class="text-body-small">Esc</v-kbd>
        </template>
      </v-text-field>

      <v-divider />

      <v-list density="comfortable" max-height="420" class="py-2" nav>
        <v-list-item
          v-for="(item, i) in results"
          :key="item.to"
          :active="i === active"
          color="primary"
          :prepend-icon="groupIcon(item.group)"
          :title="item.title"
          :subtitle="item.group"
          @click="go(item.to)"
          @mouseenter="active = i"
        >
          <template #append>
            <v-icon icon="mdi-keyboard-return" size="16" class="text-medium-emphasis" />
          </template>
        </v-list-item>

        <div v-if="results.length === 0" class="pa-6 text-center text-medium-emphasis">
          No results for “{{ query }}”
        </div>
      </v-list>
    </v-card>
  </v-dialog>
</template>
