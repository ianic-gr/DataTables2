/**
 * examples/data/mockApi.ts
 *
 * A fake backend for the server-mode examples. It does in the browser what your API
 * would do on the server: search, filter, sort and page, with some latency.
 *
 * Response shape: { data: Car[], meta: { total: number } }
 * so the examples also show `returnObjectAttributesMap`.
 */

import type { Car } from "./cars";
import _ from "lodash";

type Comparison = ">" | "<" | ">=" | "<=" | "=";

export interface MockApiParams {
  page?: number;
  itemsPerPage?: number;
  sortBy?: readonly { key: string; order?: boolean | "asc" | "desc" }[];
  search?: string | null;
  advancedFilters: Record<string, { value?: any; comparison?: Comparison }>;
  hardFilters: Record<string, { query?: Record<string, unknown> } | null | undefined>;
}

export interface MockApiResponse {
  data: Car[];
  meta: { total: number };
}

const compare = (a: number, b: number, comparison: Comparison = "=") => {
  switch (comparison) {
    case ">": {
      return a > b;
    }
    case "<": {
      return a < b;
    }
    case ">=": {
      return a >= b;
    }
    case "<=": {
      return a <= b;
    }
    default: {
      return a === b;
    }
  }
};

const matches = (rowValue: unknown, filter: { value?: any; comparison?: Comparison }) => {
  const { value, comparison } = filter;
  if (value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) {
    return true;
  }

  if (typeof rowValue === "number" && !Array.isArray(value)) {
    return compare(rowValue, Number(value), comparison);
  }

  const values = (Array.isArray(value) ? value : [value]).map((v) => String(v).toLowerCase());
  const rowValues = (Array.isArray(rowValue) ? rowValue : [rowValue]).map((v) => String(v).toLowerCase());

  return Array.isArray(value)
    ? rowValues.some((v) => values.includes(v))
    : rowValues.some((v) => v.includes(values[0]!));
};

export function createMockApi(rows: Car[], latency = 400) {
  return async function get(params: MockApiParams): Promise<MockApiResponse> {
    const { page = 1, itemsPerPage = 10, sortBy = [], search, advancedFilters, hardFilters } = params;

    await new Promise((resolve) => setTimeout(resolve, latency));

    let result = rows;

    if (search) {
      const query = search.toLowerCase();
      result = result.filter((row) => JSON.stringify(row).toLowerCase().includes(query));
    }

    for (const [key, filter] of Object.entries(advancedFilters ?? {})) {
      result = result.filter((row) => matches(_.get(row, key), filter));
    }

    // Hard filters: this API reads `query` as { [rowKey]: expectedValue }
    for (const hardFilter of Object.values(hardFilters ?? {})) {
      for (const [key, expected] of Object.entries(hardFilter?.query ?? {})) {
        result = result.filter((row) => _.get(row, key) === expected);
      }
    }

    if (sortBy.length > 0) {
      result = _.orderBy(
        result,
        sortBy.map((sort) => (row: Car) => _.get(row, sort.key)),
        sortBy.map((sort) => (sort.order === "desc" ? "desc" : "asc")),
      );
    }

    const total = result.length;
    const data = itemsPerPage === -1 ? result : result.slice((page - 1) * itemsPerPage, page * itemsPerPage);

    return { data, meta: { total } };
  };
}
