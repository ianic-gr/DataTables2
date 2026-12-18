<script setup lang="ts">
  import { type ChangelogRelease, type MarkdownBlock, parseChangelog } from "@/docs/markdown";
  import { npmUrl, repoUrl } from "@/docs/nav";
  import { version } from "@/docs/version";
  import changelogSource from "../../CHANGELOG.md?raw";

  const { releases } = parseChangelog(changelogSource);

  const query = ref("");

  const sectionStyle: Record<string, { color: string; icon: string }> = {
    Added: { color: "success", icon: "mdi-plus-circle-outline" },
    Changed: { color: "info", icon: "mdi-swap-horizontal-circle-outline" },
    Fixed: { color: "warning", icon: "mdi-wrench-outline" },
    Removed: { color: "error", icon: "mdi-minus-circle-outline" },
    Deprecated: { color: "grey", icon: "mdi-clock-alert-outline" },
    Security: { color: "error", icon: "mdi-shield-alert-outline" },
  };

  const blockText = (block: MarkdownBlock) => (block.type === "list" ? block.items.join(" ") : block.text);

  const matches = (release: ChangelogRelease) => {
    const terms = query.value.toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return true;

    const text = [release.version, release.date, ...release.blocks.map((block) => blockText(block))].join(" ").toLowerCase();
    // "datepicker" also finds "date picker" and "date-picker"
    const compact = text.replace(/[\s-]+/g, "");
    return terms.every((term) => text.includes(term) || compact.includes(term.replaceAll("-", "")));
  };

  /** "1.0.3" and "0.15.x" → "1.0" and "0.15"; "Unreleased" stays. */
  const minorOf = (release: string) => (/^\d/.test(release) ? release.split(".").slice(0, 2).join(".") : release);

  const groups = computed(() =>
    releases
      .filter((release) => matches(release))
      .reduce<{ title: string; releases: ChangelogRelease[] }[]>((result, release) => {
        const title = minorOf(release.version);
        const last = result.at(-1);

        if (last?.title === title) last.releases.push(release);
        else result.push({ title, releases: [release] });

        return result;
      }, []),
  );

  /** The release that contains the version in package.json, e.g. "0.15.x" for 0.15.4. */
  const isCurrent = (release: string) => {
    const [major, minor] = version.split(".");
    return release === version || release === `${major}.${minor}.x`;
  };

  const anchor = (release: string) => `v${release.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;
  const label = (release: string) => (/^\d/.test(release) ? `v${release}` : release);

  const formatDate = (date: string) =>
    date
      .split(" to ")
      .map((day) =>
        /^\d{4}-\d{2}-\d{2}$/.test(day)
          ? new Date(`${day}T00:00:00`).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
          : day,
      )
      .join(" – ");
</script>

<template>
  <DocsPage
    edit-path="CHANGELOG.md"
    :lead="`Notable changes of every release. The source is [CHANGELOG.md](${repoUrl}/blob/main/CHANGELOG.md), in the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format.`"
    :tags="[`latest: v${version}`]"
    title="Changelog"
  >
    <div class="d-flex flex-wrap align-center ga-4 mb-2">
      <v-text-field
        v-model="query"
        class="flex-grow-1"
        clearable
        density="compact"
        hide-details
        max-width="420"
        min-width="300"
        placeholder="Filter releases, e.g. “export” or “0.14”"
        prepend-inner-icon="mdi-filter-variant"
        rounded="lg"
        variant="outlined"
      />

      <v-spacer />

      <v-btn
        class="text-none"
        :href="npmUrl"
        prepend-icon="mdi-package-variant-closed"
        target="_blank"
        variant="text"
      >
        npm
      </v-btn>
    </div>

    <p v-if="groups.length === 0" class="text-medium-emphasis py-8 text-center">No release matches “{{ query }}”.</p>

    <template v-for="group in groups" :key="group.title">
      <DocsHeading :id="anchor(group.title)">{{ label(group.title) }}</DocsHeading>

      <v-card
        v-for="release in group.releases"
        :id="anchor(release.version)"
        :key="release.title"
        class="docs-release mb-4"
        rounded="lg"
        variant="outlined"
      >
        <div class="d-flex flex-wrap align-center ga-2 px-4 py-3 docs-release__header">
          <a class="docs-release__version docs-mono" :href="`#${anchor(release.version)}`">
            {{ label(release.version) }}
          </a>

          <v-chip
            v-if="isCurrent(release.version)"
            color="primary"
            label
            size="x-small"
            variant="flat"
          >
            latest
          </v-chip>

          <v-chip
            v-if="release.version === 'Unreleased'"
            color="secondary"
            label
            size="x-small"
            variant="flat"
          >
            next
          </v-chip>

          <v-spacer />

          <span v-if="release.date" class="text-body-small text-medium-emphasis">
            <v-icon class="me-1" icon="mdi-calendar-blank-outline" size="14" />{{ formatDate(release.date) }}
          </span>
        </div>

        <v-divider />

        <div class="px-4 py-3 docs-prose">
          <template v-for="(block, j) in release.blocks" :key="j">
            <v-chip
              v-if="block.type === 'heading'"
              class="mb-1 font-weight-medium"
              :color="sectionStyle[block.text]?.color ?? 'grey'"
              label
              :prepend-icon="sectionStyle[block.text]?.icon ?? 'mdi-circle-small'"
              size="small"
              variant="tonal"
            >
              {{ block.text }}
            </v-chip>

            <ul v-else-if="block.type === 'list'" class="docs-release__list">
              <li v-for="(item, k) in block.items" :key="k"><DocsText :text="item" /></li>
            </ul>

            <p v-else class="mb-2"><DocsText :text="block.text" /></p>
          </template>
        </div>
      </v-card>
    </template>
  </DocsPage>
</template>

<style lang="scss">
  .docs-release {
    scroll-margin-top: 80px;

    &__header {
      background: rgb(var(--v-theme-surface-light));
    }

    &__version {
      font-size: 1rem;
      font-weight: 700;
      color: rgb(var(--v-theme-on-surface)) !important;
      text-decoration: none;

      &:hover {
        color: rgb(var(--v-theme-primary)) !important;
      }
    }

    &__list {
      margin-top: 4px;
      margin-bottom: 8px !important;
    }
  }
</style>
