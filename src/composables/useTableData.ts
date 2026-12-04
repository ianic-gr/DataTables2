import type { ActiveFilter, Comparison, DataItem, DateBounds, FilterQuery, HardFilterQuery, Header, ResolvedTableProps } from "@/types";
import { computed, inject, shallowRef, watch } from "vue";
import { useTableState } from "@/composables/useTableState";
import compareValues from "@/utils/compareValues";
import { deepEqual } from "@/utils/deepEqual";
import { getAdvancedFilter } from "@/utils/getAdvancedFilter";

export function useTableData() {
  const { advancedFiltersState, hardFiltersState } = useTableState();
  const table_props = inject<ResolvedTableProps>("table_props")!;
  const tableData = shallowRef<DataItem[]>();

  function filterDateRange(value: unknown, start: number, end: number) {
    const t = new Date(value as string | number | Date).getTime();
    return t >= start && t <= end;
  }

  function filterByValue(value: unknown, filterValue: unknown) {
    if (Array.isArray(filterValue)) {
      return filterValue.map((f) => f.toString().toLowerCase()).includes(value?.toString().toLowerCase());
    }
    return value?.toString().toLowerCase().includes(String(filterValue).toLowerCase());
  }

  function applyFilter(
    value: unknown,
    filterValue: unknown,
    filterComparison: Comparison,
    header: Header,
    dateBounds: DateBounds | null,
  ) {
    switch (getAdvancedFilter(header)?.component) {
      case "datepicker": {
        return filterDateRange(value, dateBounds!.start, dateBounds!.end);
      }
      case "comparison": {
        return compareValues(Number(value), Number(filterValue), filterComparison);
      }
      default: {
        return filterByValue(value, filterValue);
      }
    }
  }

  function mergeFilters(
    advanced: FilterQuery = {},
    hard: HardFilterQuery = {},
  ): FilterQuery {
    const hardFilters: FilterQuery = {};
    for (const filter of Object.values(hard)) {
      if (filter?.args) {
        Object.assign(hardFilters, filter.args);
      }
    }
    return { ...advanced, ...hardFilters };
  }

  function getNestedValue(obj: DataItem, path: string): any {
    return path.split(".").reduce<any>((acc, key) => acc?.[key], obj);
  }

  function resolveFilterValue(item: DataItem, key: string, header: Header) {
    const raw = getNestedValue(item, key);
    const fn = getAdvancedFilter(header)?.filterReturnValue;
    return typeof fn === "function" ? fn({ value: raw, item }) : raw;
  }

  const headerMap = computed(() => {
    const map = new Map<string, Header>();
    for (const h of table_props.headers ?? []) {
      map.set(getAdvancedFilter(h)?.key ?? h.key, h);
    }
    return map;
  });

  const filteredData = computed(() => {
    const items = tableData.value;
    if (!items?.length) {
      return [];
    }

    const filters = mergeFilters(advancedFiltersState.value, hardFiltersState.value);
    const activeFilters: ActiveFilter[] = [];

    for (const [key, filter] of Object.entries(filters)) {
      const { value: filterValue, comparison: filterComparison = "=" } = filter;
      if (!filterValue) {
        continue;
      }

      const header = headerMap.value.get(key);
      if (!header) {
        continue;
      }

      let dateBounds: DateBounds | null = null;
      const advancedFilter = getAdvancedFilter(header);
      if (advancedFilter?.component === "datepicker") {
        const values = Array.isArray(filterValue) ? filterValue : [filterValue];
        dateBounds = {
          start: new Date(values[0]).setHours(0, 0, 0, 0),
          end: new Date(values.at(-1)).setHours(23, 59, 59, 999),
        };
      }

      const customFilterFn = typeof advancedFilter?.customFilterFn === "function" ? advancedFilter.customFilterFn : null;

      activeFilters.push({ key, filterValue, filterComparison, header, customFilterFn, dateBounds });
    }

    if (activeFilters.length === 0) {
      return items;
    }

    return items.filter((item) =>
      activeFilters.every(({ key, filterValue, filterComparison, header, customFilterFn, dateBounds }) => {
        const value = resolveFilterValue(item, key, header);
        return customFilterFn
          ? customFilterFn({ value, filterValue, filterComparison, header, item })
          : applyFilter(value, filterValue, filterComparison, header, dateBounds);
      }),
    );
  });

  watch(
    () => table_props.data,
    (newValue, oldValue) => {
      if (!deepEqual(newValue, oldValue)) {
        tableData.value = newValue;
      }
    },
    { deep: true, immediate: true },
  );

  return { tableData, filteredData };
}
