<script setup lang="ts">
  import { parseChangelog } from "@/docs/markdown";
  import { version } from "@/docs/version";
  import changelogSource from "../../CHANGELOG.md?raw";

  const { intro, releases } = parseChangelog(changelogSource);

  const sectionColors: Record<string, string> = {
    Added: "success",
    Changed: "info",
    Fixed: "warning",
    Removed: "error",
    Deprecated: "error",
    Security: "error",
  };

  const anchor = (release: string) => `v-${release.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;

  /** The release line that contains the version in package.json, e.g. "0.15.x" for 0.15.4. */
  const isCurrent = (release: string) => {
    const [major, minor] = version.split(".");
    return release === version || release === `${major}.${minor}.x`;
  };
</script>

<template>
  <DocsPage title="Changelog">
    <p class="text-medium-emphasis">
      Current version: <code>{{ version }}</code>. This page shows <code>CHANGELOG.md</code> from the repository root.
      Edit that file and the page updates.
    </p>

    <template v-for="(block, i) in intro" :key="`intro-${i}`">
      <p v-if="block.type === 'paragraph'" class="text-medium-emphasis"><DocsText :text="block.text" /></p>
    </template>

    <v-timeline
      align="start"
      class="mt-6"
      density="compact"
      side="end"
      truncate-line="both"
    >
      <v-timeline-item
        v-for="release in releases"
        :key="release.title"
        :dot-color="release.version === 'Unreleased' ? 'deep-purple' : isCurrent(release.version) ? 'primary' : 'grey'"
        size="small"
        width="100%"
      >
        <v-card
          :id="anchor(release.version)"
          border
          class="docs-release mb-2"
          flat
          rounded="lg"
        >
          <v-card-item>
            <v-card-title class="d-flex align-center flex-wrap ga-2">
              <a class="docs-anchor" :href="`#${anchor(release.version)}`">{{ release.version }}</a>
              <v-chip v-if="isCurrent(release.version)" color="primary" label size="x-small">current</v-chip>
              <v-chip v-if="release.version === 'Unreleased'" color="deep-purple" label size="x-small">not published</v-chip>
            </v-card-title>

            <v-card-subtitle v-if="release.date">{{ release.date }}</v-card-subtitle>
          </v-card-item>

          <v-card-text class="docs-prose">
            <template v-for="(block, j) in release.blocks" :key="j">
              <v-chip
                v-if="block.type === 'heading'"
                class="mt-2 mb-1"
                :color="sectionColors[block.text] ?? 'grey'"
                label
                size="small"
                variant="tonal"
              >
                {{ block.text }}
              </v-chip>

              <ul v-else-if="block.type === 'list'">
                <li v-for="(item, k) in block.items" :key="k"><DocsText :text="item" /></li>
              </ul>

              <p v-else><DocsText :text="block.text" /></p>
            </template>
          </v-card-text>
        </v-card>
      </v-timeline-item>
    </v-timeline>
  </DocsPage>
</template>

<style scoped>
.docs-release {
  scroll-margin-top: 80px;
  background: rgb(var(--v-theme-surface));
}

.docs-anchor {
  color: inherit;
  text-decoration: none;
}
</style>
