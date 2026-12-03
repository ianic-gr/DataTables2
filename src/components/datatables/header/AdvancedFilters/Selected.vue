<script setup lang="ts">
import type { FilterEntry, FilterQuery, ResolvedTableProps, SelectItem } from "@/types";
import { getAdvancedFilter } from "@/utils/getAdvancedFilter";
  import { useTableState } from "@/composables/useTableState";

  const { advancedFiltersState } = useTableState();

  const table_props = inject<ResolvedTableProps>("table_props")!;
  const model = defineModel<FilterQuery>({ default: () => ({}) });
  const emit = defineEmits(["save"]);

  const chipName = (tag: FilterEntry, key: string) => {
    const header = table_props.headers.find((header) => {
      const headerKey = getAdvancedFilter(header)?.key ?? header.key;
      return headerKey === key;
    });
    const advancedFilter = getAdvancedFilter(header);

    const operator = tag.comparison === "=" ? ":" : " " + tag.comparison;
    const tags: unknown[] = Array.isArray(tag.value) ? tag.value : [tag.value];

    const returnTags = tags
      .filter((_, i) => {
        if (advancedFilter?.component === "datepicker") {
          if (i !== 0 && i !== tags.length - 1) {
            return false;
          }
        }

        return true;
      })
      .map((tag) => {
        const advancedFilterItems = advancedFilter?.options?.items ?? [];
        let tagItem = tag;
        let foundFilter: SelectItem | undefined;

        if (advancedFilterItems.length) {
          foundFilter = advancedFilterItems.find((v) => v.value === tag);

          if (foundFilter) {
            tagItem = foundFilter.title;
          }
        }

        if (typeof advancedFilter?.valueFormatter === "function") {
          tagItem = advancedFilter.valueFormatter({
            item: foundFilter,
            value: tag,
          });
        }

        return tagItem;
      });

    return `${header?.title ?? key}${operator === "between" ? "" : operator} ${returnTags.join(", ")}`;
  };

  const removeFilter = (key: string) => {
    model.value[key] = { comparison: "=", value: null };
    emit("save");
  };
</script>

<template>
  <v-sheet>
    <v-chip-group>
      <v-chip
        v-for="(tag, key) in advancedFiltersState"
        :key="key"
        class="my-0"
        :text="chipName(tag, key)"
        closable
        :value="tag"
        density="comfortable"
        @click:close="removeFilter(key)"
      />
    </v-chip-group>
  </v-sheet>
</template>
