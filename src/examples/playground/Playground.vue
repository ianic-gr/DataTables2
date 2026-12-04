<script setup lang="ts">
  import type { ColumnDef } from "@ianicdev/datatables2";
  import moment from "moment";
  import { VChip } from "vuetify/components";
  import ExpandedVue from "@/components/examples/components/Expanded.vue";
  import { useCellRendererFrameworks } from "@/composables/useCellRendererFrameworks";
  import datetimeFormatter from "@/utils/datetimeFormatter";

  // First, define your data DTO type
  type CarData = {
    id: number;
    name: string;
    date: string;
    engine: string;
    horsepower: string;
    torque: number;
    pop?: {
      stop: string;
    };
    skop?: Array<{
      pop: string;
    }>;
    alarms: Array<{
      alarm: string;
      active: number;
    }>;
  };

  // Usage example with your headers
  const headers: ColumnDef<CarData>[] = [
    {
      title: "ID",
      key: "id",
      width: 50,
      advancedFilter: false,
      hidden: true,
    },
    {
      title: "First Name",
      key: "name",
      cell: ({ value }) => {
        const { DTLink } = useCellRendererFrameworks();

        return h(DTLink, {
          options: {
            variant: "link",
            text: value,
            class: "primary-text font-weight-bold text-decoration-none",
            href: "#",
          },
        });
      },
      advancedFilter: {
        component: "select",
        valueFormatter: ({ value }) => {
          return value === "Chevrolet Camaro" ? "Vrooom!!" : "Oh yes!";
        },
        options: {
          multiple: true,
          items: [
            { title: "Camaro", value: "Chevrolet Camaro" },
            { title: "Mustang", value: "Ford Mustang" },
          ],
        },
      },
    },
    {
      title: "Full Name",
      key: "fullName",
      hidden: true,
      value: (item) => `${item.name} <b>${moment(item.date).format("YYYY-MM-DD h:mm:ss a")}</b>`,
    },
    {
      title: "Date",
      key: "date",
      cellProps: { class: "font-weight-bold" },
      sortRaw: (a, b) => Date.parse(a.date) - Date.parse(b.date),
      excelCellFormat: "dd/mm/yyyy hh:mm:ss",
      advancedFilter: {
        component: "datepicker",
        options: {
          returnFormat: "DD/MM/YYYY",
          multiple: "range",
        },
      },
      value: (item) => {
        if (!item.date) return "-";
        return datetimeFormatter(item.date);
      },
    },
    {
      title: "Engine",
      key: "engine",
      cell: ({ value }) => h("b", value),
    },
    {
      title: "Horsepower",
      key: "horsepower",
      value: (item) => Number(item.horsepower) / 1000,
      advancedFilter: {
        component: "comparison",
        filterReturnValue: ({ value }) => {
          return value / 1000;
        },
      },
    },
    {
      title: "Pop Stop",
      key: "pop.stop",
    },
    {
      title: "Skop",
      key: "skop[0].pop",
      advancedFilter: {
        component: "number",
        options: {
          controlVariant: "stacked",
        },
      },
    },
    {
      title: "Random",
      key: "random",
      value: () => Math.floor(Math.random() * 100_000),
      advancedFilter: {
        key: "name",
      },
    },
    {
      title: "Alarms",
      key: "alarms",
      advancedFilter: {
        component: "select",
        options: {
          multiple: true,
          items: [
            {
              title: "Engine Fail",
              value: "engine_fail",
            },
            {
              title: "Overheat",
              value: "overheat",
            },
            {
              title: "Burst",
              value: "burst",
            },
          ],
        },
        customFilterFn: ({ value, filterValue }) => {
          if (!filterValue?.length) return true;

          const activeAlarms = new Set(
            value
              .filter((item: CarData["alarms"][number]) => item.active === 1)
              .map((item: CarData["alarms"][number]) => item.alarm),
          );

          for (const alarm of Array.isArray(filterValue) ? filterValue : [filterValue]) {
            if (activeAlarms.has(alarm)) {
              return true;
            }
          }

          return false;
        },
      },
      cell: ({ item }) => {
        const badges = [];
        for (const i in item.alarms) {
          if (item.alarms[i].active === 1) {
            let alarmColor = "error";

            if (item.alarms[i].alarm === "overheat") {
              alarmColor = "warning";
            }

            badges.push(
              h(
                VChip,
                {
                  class: "font-weight-bold text-center py-1 px-4",
                  style: "height:unset",
                  color: alarmColor,
                  size: "small",
                },
                {
                  default: () => h("div", item.alarms[i].alarm),
                },
              ),
            );
          }
        }
        return h("div", { class: "d-flex", style: "gap: 0.2rem" }, badges);
      },
      value: (item) => {
        return item.alarms
          .filter((alarm) => alarm.active === 1)
          .map((alarm) => alarm.alarm)
          .join(", ");
      },
    },
    {
      title: "Actions",
      key: "actions",
      printable: false,
      sortable: false,
      advancedFilter: false,
      cell: ({ item }) => {
        const { DTActionButtons } = useCellRendererFrameworks();

        const buttons = [
          {
            title: "View",
            prependIcon: "mdi-eye",
            onClick: () => {
              alert("View " + item.name);
            },
          },
          {
            title: "Edit",
            prependIcon: "mdi-pencil",
            onClick: () => {
              alert("Edit " + item.name);
            },
          },
          {
            title: "Delete",
            prependIcon: "mdi-delete",
            class: "text-error",
            onClick: () => {
              alert("Delete " + item.name);
            },
          },
        ];

        return h(DTActionButtons, {
          buttons,
        });
      },
    },
  ];

  const data = ref([
    {
      id: 1,
      name: "Chevrolet Camaro",
      date: "2026-04-09T10:10:22.000000Z",
      engine: "V8",
      horsepower: "670.451",
      torque: 415,
      pop: {
        stop: "Hellox",
      },
      alarms: [
        { alarm: "burst", active: 1 },
        { alarm: "engine_fail", active: 0 },
        { alarm: "overheat", active: 0 },
      ],
    },
    {
      id: 2,
      name: "Ford Mustang",
      date: "2026-04-10T10:10:22.000000Z",
      engine: "V8",
      horsepower: "5851.226",
      torque: 312,
      skop: [
        {
          pop: "22222222222222222",
        },
        {
          pop: "xxxxxxxxxxxxx",
        },
      ],
      alarms: [
        { alarm: "burst", active: 1 },
        { alarm: "engine_fail", active: 0 },
        { alarm: "overheat", active: 1 },
      ],
    },
    {
      id: 3,
      name: "Chevrolet Camaro",
      date: "2026-03-11T10:10:22.000000Z",
      engine: "V8",
      horsepower: "164.536",
      torque: 415,
      alarms: [
        { alarm: "burst", active: 0 },
        { alarm: "engine_fail", active: 1 },
        { alarm: "overheat", active: 0 },
      ],
    },
    {
      id: 4,
      name: "Ford Mustang",
      date: "2026-04-17T10:10:22.000000Z",
      engine: "*",
      horsepower: "999994.758",
      torque: 312,
      alarms: [
        { alarm: "burst", active: 0 },
        { alarm: "engine_fail", active: 0 },
        { alarm: "overheat", active: 0 },
      ],
    },
  ]);

  const hardFilters = ref([
    {
      text: "Mustang",
      active: true,
      args: {
        name: {
          value: "Mustang",
        },
      },
    },
    {
      text: "V8",
      args: {
        engine: {
          value: "V8",
        },
      },
      query: {
        trashed: {
          value: true,
        },
      },
    },
    {
      text: "deleted",
      value: "pop",
      query: {
        trashed: {
          value: true,
        },
      },
    },
  ]);

  const options = ref({
    header: {
      components: {
        toolbar: markRaw(ExpandedVue),
      },
      export: {
        buttons: {
          disabled: false,
        },
      },
    },
    showExpand: true,
    expandedRowRenderer: markRaw(ExpandedVue),
    advancedFilters: {
      onMounted: () => {},
    },
    color: "red",
  });

  const table = ref();

  onMounted(async () => {
    setTimeout(() => {
      table.value.updateAdvancedFilter("engine", "V8");
    }, 2000);
  });
</script>
<template>
  <DataTable
    id="test"
    ref="table"
    class="mb-4"
    :data="data"
    :hard-filters="hardFilters"
    :headers="headers"
    :options="options"
  />
</template>
