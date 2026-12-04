import type { TableSection, TableState } from "@/types";
import { defineStore } from "pinia";
import { ref } from "vue";

export const useDatatablesStore = defineStore("datatables", () => {
  const tables = ref<TableState[]>([]);

  const addTable = ({ table_id }: { table_id: string }) => {
    const existingTableIndex = tables.value.findIndex((table) => table.id === table_id);

    const preset: Omit<TableState, "id"> = {
      search: {
        query: "",
      },
      advancedFilters: {
        query: {},
      },
      hardFilters: {
        query: {},
      },
      options: {
        hash: null,
        columns: {},
        state: {},
      },
    };

    if (existingTableIndex !== -1) {
      tables.value.splice(existingTableIndex, 1);
    }

    tables.value.push({ id: table_id, ...preset });
  };

  const hashString = async (input: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(input);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
    return hashHex;
  };

  const setTableHash = ({ table_id, headers }: { table_id: string; headers?: unknown[] }) => {
    hashString(JSON.stringify(headers ?? [])).then((hash) => {
      setData({ table_id, name: "options", value: { hash } });
    });
  };

  const setData = ({ table_id, name, value }: { table_id: string; name: TableSection; value: Record<string, unknown> }) => {
    tables.value = tables.value.map((table) => {
      if (table.id === table_id && Object.prototype.hasOwnProperty.call(table, name)) {
        const targetObj = table[name] as Record<string, unknown>;

        if (targetObj && typeof value === "object") {
          for (const prop in value) {
            if (prop in targetObj) {
              targetObj[prop] = value[prop];
            }
          }
        }
      }

      return table;
    });
  };

  const restoreData = ({ table_id, data }: { table_id: string; data: TableState }) => {
    tables.value = tables.value.map((table) => {
      if (table.id === table_id) {
        table = data;
      }
      return table;
    });
  };

  const getCurrentTable = (table_id: string): TableState | undefined => {
    return tables.value.find((table) => {
      return table.id === table_id;
    });
  };

  return {
    // Store Data
    tables,
    // Store Methods
    addTable,
    setData,
    restoreData,
    getCurrentTable,
    // Hash
    hashString,
    setTableHash,
  };
});
