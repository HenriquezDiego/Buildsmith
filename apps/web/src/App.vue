<script setup lang="ts">
import { RouterView } from "vue-router";
</script>

<template>
  <div class="min-h-screen bg-gradient-to-b from-ink-900 to-ink-950">
    <header class="border-b border-ink-700/80 px-4 py-3">
      <p class="font-display text-2xl tracking-wide text-bone-100">
        Buildsmith
      </p>
    </header>
    <main class="mx-auto max-w-3xl px-4 py-8">
      <RouterView />
    </main>
  </div>
</template>
