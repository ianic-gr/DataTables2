<script setup lang="ts">
  /**
   * Expanded-row renderer. Receives `params: { columns, item }`.
   */
  import type { Car } from "@/examples/data/cars";

  interface Props {
    params: { item: Car; columns: unknown[] };
  }
  const props = defineProps<Props>();

  const car = computed(() => props.params.item);
</script>

<template>
  <div class="d-flex flex-wrap ga-6 py-4 px-2 text-body-medium">
    <div>
      <div class="text-body-small text-medium-emphasis">Dealer</div>
      {{ car.dealer.city }}, {{ car.dealer.country }}
    </div>

    <div>
      <div class="text-body-small text-medium-emphasis">Engine</div>
      {{ car.engine }} · {{ car.horsepower }} hp
    </div>

    <div>
      <div class="text-body-small text-medium-emphasis">Price</div>
      € {{ car.price.toLocaleString() }}
    </div>

    <div>
      <div class="text-body-small text-medium-emphasis">Tags</div>
      {{ car.tags.join(", ") || "-" }}
    </div>
  </div>
</template>
