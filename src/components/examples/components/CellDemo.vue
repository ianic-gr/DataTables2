<script setup lang="ts">
  defineProps({
    item: {
      type: Object,
      required: true,
    },
  });
</script>

<template>{{ item.name }}</template>
