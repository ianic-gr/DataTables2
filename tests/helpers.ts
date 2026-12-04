import type { ResolvedTableProps, TableProps } from "@/types";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createPinia, type Pinia, setActivePinia } from "pinia";
import { vi } from "vitest";
import { defineComponent, reactive } from "vue";
import { createI18n } from "vue-i18n";
import { createMemoryHistory, createRouter } from "vue-router";
import { createVuetify } from "vuetify";
import DataTable from "@/components/datatables/index.vue";
import dataTables from "@/plugins/dataTables";
import { useDatatablesStore } from "@/stores/DatatablesStore";
import { de, el, en, pt } from "../lib/locale/index.js";

export const createTestI18n = () =>
  createI18n({
    legacy: false,
    locale: "en",
    fallbackLocale: "en",
    messages: {
      en: { $datatables: en },
      el: { $datatables: el },
      de: { $datatables: de },
      pt: { $datatables: pt },
    },
  });

export const createTestRouter = () =>
  createRouter({ history: createMemoryHistory(), routes: [{ path: "/:all(.*)*", component: { render: () => null } }] });

/** Table props as `DataTable` resolves them after applying its defaults. */
export function makeTableProps(props: Partial<TableProps> = {}): ResolvedTableProps {
  return reactive({
    id: "test-table",
    data: [],
    options: {},
    params: {},
    hardFilters: [],
    headers: [],
    loading: false,
    locale: "en",
    title: "",
    virtual: false,
    api: undefined,
    ...props,
  }) as ResolvedTableProps;
}

interface SetupOptions {
  tableProps?: ResolvedTableProps;
  provide?: Record<string, unknown>;
  pinia?: Pinia;
  /** Registers the table in the store before the composable runs (default true). */
  addTable?: boolean;
}

/**
 * Runs a composable inside a mounted component that has what the library's
 * components provide: plugin options, table props, Pinia and vue-i18n.
 */
export function withSetup<T>(composable: () => T, options: SetupOptions = {}) {
  const pinia = options.pinia ?? createPinia();
  setActivePinia(pinia);

  const tableProps = options.tableProps ?? makeTableProps();
  if (options.addTable !== false) {
    useDatatablesStore().addTable({ table_id: tableProps.id });
  }

  let result!: T;
  const wrapper = mount(
    defineComponent({
      setup() {
        result = composable();
        return () => null;
      },
    }),
    {
      global: {
        plugins: [pinia, createTestI18n(), dataTables],
        provide: { table_props: tableProps, ...options.provide },
      },
    },
  );

  return { result, wrapper, tableProps, store: useDatatablesStore() };
}

// ---------------------------------------------------------------------------
// Full component helpers
// ---------------------------------------------------------------------------

const mounted: VueWrapper[] = [];

/** Unmounts every table mounted with `mountDataTable` and empties the document. */
export function cleanupDataTables() {
  while (mounted.length > 0) {
    mounted.pop()!.unmount();
  }
  document.body.innerHTML = "";
}

export interface MountOptions {
  attrs?: Record<string, unknown>;
  i18n?: ReturnType<typeof createTestI18n>;
  pinia?: Pinia;
  /** Waits until the table body has rendered (default true). */
  waitForBody?: boolean;
}

/** Mounts `<DataTable>` the way a host app would and waits until the table has rendered. */
export async function mountDataTable(props: Partial<TableProps> & Record<string, unknown>, options: MountOptions = {}) {
  const wrapper = mount(DataTable, {
    props: { id: "cars", ...props } as TableProps,
    attrs: options.attrs,
    global: {
      plugins: [
        createVuetify(),
        options.pinia ?? createPinia(),
        options.i18n ?? createTestI18n(),
        createTestRouter(),
        dataTables,
      ],
    },
    attachTo: document.body,
  });
  mounted.push(wrapper);

  if (options.waitForBody !== false) {
    await waitUntil(() => wrapper.find("tbody").exists());
  }

  return wrapper;
}

/** Retries `check` until it neither throws nor returns false, settling Vue updates between tries. */
export async function waitUntil(check: () => unknown, timeout = 3000) {
  await vi.waitFor(
    async () => {
      await flushPromises();
      if (check() === false) {
        throw new Error("condition not met");
      }
    },
    { timeout, interval: 20 },
  );
  await flushPromises();
}

export const columnTitles = (w: VueWrapper) =>
  w
    .findAll("thead th")
    .map((th) => th.text())
    .filter(Boolean);

export const bodyRows = (w: VueWrapper) =>
  w
    .findAll("tbody tr")
    .filter((tr) => !tr.classes("v-data-table-rows-no-data") && !tr.classes("expandable-row"))
    .map((tr) => tr.findAll("td").map((td) => td.text()));

export const firstColumn = (w: VueWrapper, offset = 0) => bodyRows(w).map((r) => r[offset]);

/** Elements anywhere in the document, including teleported menus and dialogs. */
export const $ = (selector: string) => document.querySelector<HTMLElement>(selector);
export const $$ = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];

/** Finds an element in the document whose trimmed text is exactly `text`. */
export function byText(text: string, selector = "button, .v-list-item, .v-chip, label") {
  return $$(selector).find((node) => node.textContent?.trim() === text);
}

export async function click(node: Element | null | undefined) {
  if (!node) {
    throw new Error("click: element not found");
  }
  (node as HTMLElement).click();
  await flushPromises();
}

/** Reports a new width to every ResizeObserver watching `target` (see tests/setup.ts). */
export async function resizeTo(target: Element, width: number) {
  type Stub = { callback: ResizeObserverCallback; targets: Set<Element> };
  const observers = (globalThis as unknown as { __resizeObservers: Set<Stub> }).__resizeObservers;

  for (const observer of observers) {
    if (!observer.targets.has(target)) {
      continue;
    }
    const entry = { target, contentRect: { width, height: 500 } } as unknown as ResizeObserverEntry;
    observer.callback([entry], observer as unknown as ResizeObserver);
  }
  await flushPromises();
}

/** Opens the "More" menu and returns the titles of its entries. */
export async function openMoreMenu() {
  await waitUntil(() => !!$("#header-options"));
  await click($("#header-options"));
  await waitUntil(() => $$(".options-list .v-list-item").length > 0);
  return $$(".options-list .v-list-item").map((node) => node.textContent?.trim());
}
