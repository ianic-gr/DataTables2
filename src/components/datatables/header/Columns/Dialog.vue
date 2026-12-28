<script setup lang="ts">
  import type { Header, PluginOptions, ResolvedTableProps } from "@/types";
  import type { SortableEvent } from "sortablejs";
  import { useSortable } from "@vueuse/integrations/useSortable";
  import { useDatastate } from "@/composables/useDataState";
  import { useTableState } from "@/composables/useTableState";
  import { deepEqual } from "@/utils/deepEqual";

  const table_props = inject<ResolvedTableProps>("table_props")!;
  const datatablesPluginOptions = inject<PluginOptions>("datatablesPluginOptions")!;

  const { tableState } = useTableState();
  const { tableDataState } = useDatastate(table_props);

  const componentKey = ref(0);
  const listRef = useTemplateRef("listRef");
  const dialog = ref(false);
  const sortedHeaders = ref<Header[]>([]);

  const selectedList = ref<string[]>([]);
  const sortedList = ref<string[]>([]);

  const allSelected = computed({
    get: () =>
      sortedHeaders.value.length > 0 && sortedHeaders.value.every((header) => selectedList.value.includes(header.key)),
    set: (value) => {
      selectedList.value = value ? sortedHeaders.value.map((header) => header.key) : [];
    },
  });

  const someSelected = computed(
    () => !allSelected.value && sortedHeaders.value.some((header) => selectedList.value.includes(header.key)),
  );

  const openDialog = () => {
    dialog.value = true;
  };

  onMounted(async () => {
    selectedList.value = tableState.value.options.columns?.selected ?? [];
    sortedList.value = tableState.value.options.columns?.sorted ?? [];

    sortedHeaders.value = sortedList.value
      .map((sortedHeader) => table_props.headers.find((header) => header.key === sortedHeader))
      .filter((header): header is Header => header !== undefined);

    await nextTick();

    const { option } = useSortable(() => listRef.value?.$el, sortedHeaders, {
      onUpdate: async (evt: SortableEvent) => {
        await nextTick();

        const newSortedList = Array.from(evt.from.children).map(function (item) {
          return item.getAttribute("header-keys") ?? "";
        });

        if (!deepEqual(newSortedList, sortedList.value)) {
          sortedList.value = newSortedList;
        }
      },
    });

    option("animation", 200);
  });

  const save = () => {
    if (
      !deepEqual(selectedList.value, tableState.value.options.columns?.selected)
      || !deepEqual(sortedList.value, tableState.value.options.columns?.sorted)
    ) {
      tableDataState.value.options.columns.selected = selectedList.value;
      tableDataState.value.options.columns.sorted = sortedList.value;
    }

    dialog.value = false;
  };

  defineExpose({ openDialog });
</script>

<template>
  <v-dialog v-model="dialog" eager max-width="500" :retain-focus="false">
    <template #default="{ isActive }">
      <v-card rounded="lg">
        <v-card-title class="d-flex justify-space-between align-center">
          <div class="text-medium-emphasis ps-2">
            {{ $t("$datatables.selectColumns") }}
          </div>

          <v-btn :icon="datatablesPluginOptions.header.icons.close" variant="text" @click="isActive.value = false" />
        </v-card-title>

        <v-divider />

        <v-checkbox
          v-model="allSelected"
          class="columns-select-all flex-grow-0 px-10 py-2"
          hide-details
          :indeterminate="someSelected"
          :label="$t('$datatables.selectAll')"
        />

        <v-divider />

        <v-card-text class="overflow-auto">
          <v-list ref="listRef">
            <v-list-item
              v-for="(header, i) in sortedHeaders"
              :key="`${componentKey}-${i}`"
              :header-keys="header?.key"
              :title="header?.title"
              @click="() => {}"
            >
              <template #prepend>
                <v-checkbox v-model="selectedList" hide-details :value="header?.key" />
              </template>

              <template #append>
                <v-icon :icon="datatablesPluginOptions.header.icons.drag" />
              </template>
            </v-list-item>
          </v-list>
        </v-card-text>

        <v-divider class="mt-2" />

        <v-card-actions class="my-2 d-flex justify-end">
          <v-btn class="text-none" :text="$t('$datatables.cancel')" @click="isActive.value = false" />

          <v-btn
            class="text-none"
            color="primary"
            :text="$t('$datatables.submit')"
            variant="flat"
            @click="save"
          />
        </v-card-actions>
      </v-card>
    </template>
  </v-dialog>
</template>
