<script setup lang="ts">
import Experience from './components/Experience.vue'
</script>

<template>
  <main class="w-full h-screen overflow-hidden">
    <Experience />
  </main>
</template>

<style>
/* Ensure no scrollbars */
html, body {
  margin: 0;
  padding: 0;
  overflow: hidden;
}
</style>
