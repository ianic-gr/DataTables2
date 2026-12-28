<script setup lang="ts">
  import { storeToRefs } from "pinia";
  import { useI18n } from "vue-i18n";
  import { useDisplay, useLocale, useTheme } from "vuetify";
  import { docsNav, npmUrl, repoUrl } from "@/docs/nav";
  import { version } from "@/docs/version";
  import { useDocsStore } from "@/stores/docsStore";
  import "@/styles/docs.scss";

  interface TocItem {
    id: string;
    text: string;
    level: number;
  }

  const route = useRoute();
  const router = useRouter();
  const { lgAndUp, mdAndUp } = useDisplay();
  const { locale } = useI18n({ useScope: "global" });
  const { current: vuetifyLocale } = useLocale();
  const { theme: themeChoice } = storeToRefs(useDocsStore());

  const drawer = ref<boolean | null>(null);
  const searchOpen = ref(false);
  const settingsOpen = ref(false);

  // ── Theme & language ───────────────────────────────────────────────
  // Light, dark, or follow the OS. Saved for the next visit.
  const theme = useTheme();
  watch(themeChoice, (value) => theme.change(value), { immediate: true });

  function toggleTheme(event: MouseEvent) {
    theme.setTransitionOrigin(event.currentTarget as HTMLElement);
    themeChoice.value = theme.current.value.dark ? "light" : "dark";
  }

  // The table strings follow vue-i18n; Vuetify's own strings (pagination, date picker) follow its locale
  watch(locale, (value) => (vuetifyLocale.value = value), { immediate: true });

  // ── Navigation ─────────────────────────────────────────────────────
  const groupOf = (path: string) => docsNav.find((group) => group.items.some((item) => item.to === path))?.title;
  const openedGroups = ref<string[]>([groupOf(route.path) ?? docsNav[0]!.title]);

  watch(
    () => route.path,
    (path) => {
      const group = groupOf(path);
      if (group && !openedGroups.value.includes(group)) openedGroups.value = [...openedGroups.value, group];
    },
  );

  // ── Table of contents (h2 / h3 of the page) with scroll spy ────────
  const contentRef = ref<HTMLElement>();
  const toc = ref<TocItem[]>([]);
  const activeId = ref<string>();
  let observer: MutationObserver | undefined;

  const onScroll = () => {
    let current: string | undefined;
    for (const item of toc.value) {
      const el = document.querySelector<HTMLElement>(`#${CSS.escape(item.id)}`);
      if (el && el.getBoundingClientRect().top < 120) current = item.id;
    }
    activeId.value = current ?? toc.value[0]?.id;
  };

  const buildToc = () => {
    const headings = contentRef.value?.querySelectorAll<HTMLElement>("[data-toc]") ?? [];
    const items = [...headings].map((heading) => ({
      id: heading.id,
      text: heading.textContent?.replace(/^#\s*/, "").trim() ?? "",
      level: Number(heading.dataset.toc),
    }));

    if (JSON.stringify(items) !== JSON.stringify(toc.value)) toc.value = items;
    onScroll();
  };

  const scrollTo = (id: string) => {
    const el = document.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
    if (!el) return;

    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: "smooth" });
    history.replaceState(history.state, "", `#${id}`);
  };

  // Plain internal links in docs strings (e.g. the changelog) go through the router instead of reloading the page.
  const onContentClick = (event: MouseEvent) => {
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[href^='/']");
    if (!link || event.defaultPrevented || link.target || event.ctrlKey || event.metaKey || event.shiftKey) return;

    event.preventDefault();
    router.push(link.getAttribute("href")!);
  };

  const onKeydown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement;
    const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable;

    if ((event.key === "k" && (event.ctrlKey || event.metaKey)) || (event.key === "/" && !typing)) {
      event.preventDefault();
      searchOpen.value = true;
    }
  };

  const scrollToHash = (delay = 300) => {
    if (route.hash) setTimeout(() => scrollTo(decodeURIComponent(route.hash.slice(1))), delay);
  };

  onMounted(() => {
    observer = new MutationObserver(() => buildToc());
    if (contentRef.value) observer.observe(contentRef.value, { childList: true, subtree: true });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeydown);
    buildToc();

    // Deep link on first load: wait for the lazy page and its async content
    scrollToHash(800);
  });

  onBeforeUnmount(() => {
    observer?.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("keydown", onKeydown);
  });

  watch(
    () => route.path,
    async () => {
      await nextTick();
      buildToc();

      if (route.hash) scrollToHash();
      else window.scrollTo({ top: 0 });
    },
  );

  // Same page, new anchor (e.g. a link to a changelog release)
  watch(
    () => route.hash,
    () => scrollToHash(50),
  );
</script>

<template>
  <v-app>
    <v-app-bar border="b" class="docs-app-bar" flat height="64">
      <v-app-bar-nav-icon v-if="!lgAndUp" @click="drawer = !drawer" />

      <router-link class="d-flex align-center text-decoration-none text-high-emphasis ms-4" to="/">
        <v-avatar class="me-3" color="primary" rounded="lg" size="32">
          <v-icon icon="mdi-table-large" size="20" />
        </v-avatar>

        <span class="text-title-large font-weight-bold">DataTables</span>
        <span class="text-title-large font-weight-light ms-1">2</span>
      </router-link>

      <v-chip
        class="ms-3 font-weight-medium d-none d-sm-flex"
        color="primary"
        size="small"
        title="Changelog"
        to="/changelog"
        variant="tonal"
      >
        v{{ version }}
      </v-chip>

      <v-spacer />

      <v-btn
        v-if="mdAndUp"
        class="docs-search-btn text-none me-2"
        prepend-icon="mdi-magnify"
        rounded="lg"
        variant="tonal"
        @click="searchOpen = true"
      >
        <span class="text-medium-emphasis me-8">Search</span>
        <v-kbd class="text-body-small">Ctrl K</v-kbd>
      </v-btn>

      <v-btn v-else icon="mdi-magnify" @click="searchOpen = true" />

      <v-btn :href="repoUrl" icon="mdi-github" target="_blank" title="GitHub" />

      <v-btn
        class="d-none d-sm-flex"
        :href="npmUrl"
        icon="mdi-package-variant-closed"
        target="_blank"
        title="npm"
      />

      <v-btn
        :icon="theme.current.value.dark ? 'mdi-weather-night' : 'mdi-white-balance-sunny'"
        title="Toggle theme"
        @click="toggleTheme"
      />

      <v-btn
        class="me-2"
        icon="mdi-cog-outline"
        title="Settings"
        @click="settingsOpen = true"
      />
    </v-app-bar>

    <v-navigation-drawer v-model="drawer" class="docs-nav" width="280">
      <v-list
        v-model:opened="openedGroups"
        class="pt-4"
        color="primary"
        density="compact"
        nav
        open-strategy="multiple"
      >
        <v-list-group v-for="group in docsNav" :key="group.title" :value="group.title">
          <template #activator="{ props }">
            <v-list-item v-bind="props" class="font-weight-bold" :prepend-icon="group.icon">
              <v-list-item-title class="font-weight-bold">{{ group.title }}</v-list-item-title>
            </v-list-item>
          </template>

          <v-list-item
            v-for="item in group.items"
            :key="item.to"
            class="docs-nav__item"
            exact
            rounded="lg"
            :title="item.title"
            :to="item.to"
          >
            <template v-if="item.badge" #append>
              <v-chip
                color="success"
                label
                size="x-small"
                variant="flat"
              >
                {{ item.badge }}
              </v-chip>
            </template>
          </v-list-item>
        </v-list-group>
      </v-list>

      <template #append>
        <v-divider />

        <div class="d-flex align-center px-4 py-3 ga-2">
          <v-icon class="text-medium-emphasis" icon="mdi-tag-outline" size="18" />

          <div class="flex-grow-1">
            <div class="text-label-small text-uppercase docs-overline text-medium-emphasis">Version</div>
            <div class="docs-mono text-body-medium font-weight-bold">v{{ version }}</div>
          </div>

          <v-btn
            class="text-none"
            color="primary"
            prepend-icon="mdi-history"
            rounded="lg"
            size="small"
            to="/changelog"
            variant="tonal"
          >
            Changelog
          </v-btn>
        </div>
      </template>
    </v-navigation-drawer>

    <v-navigation-drawer
      v-if="lgAndUp && toc.length > 0"
      class="docs-toc"
      floating
      location="right"
      permanent
      width="240"
    >
      <div class="pt-8 pe-4">
        <div class="text-label-small text-uppercase docs-overline text-medium-emphasis mb-2 ps-4">Contents</div>

        <ul class="docs-toc__list">
          <li
            v-for="item in toc"
            :key="item.id"
            class="docs-toc__item"
            :class="{ 'docs-toc__item--active': item.id === activeId, 'docs-toc__item--sub': item.level === 3 }"
          >
            <a :href="`#${item.id}`" @click.prevent="scrollTo(item.id)">{{ item.text }}</a>
          </li>
        </ul>
      </div>
    </v-navigation-drawer>

    <v-main>
      <v-container class="docs-container px-4 px-md-8 py-8">
        <div ref="contentRef" @click="onContentClick">
          <router-view />
        </div>
      </v-container>
    </v-main>

    <DocsSearch v-model="searchOpen" />
    <DocsSettings v-model="settingsOpen" />
  </v-app>
</template>
