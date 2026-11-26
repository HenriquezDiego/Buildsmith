<script setup lang="ts">
import { RouterView } from "vue-router";
</script>

<template>
  <div class="min-h-screen bg-gradient-to-b from-ink-900 via-ink-950 to-black text-bone-100">
    <header class="border-b border-ink-700/80 px-4 py-4">
      <div class="mx-auto flex max-w-5xl items-baseline justify-between gap-4">
        <p class="font-display text-3xl tracking-wide text-bone-100 md:text-4xl">
          Buildsmith
        </p>
        <p class="text-xs uppercase tracking-widest text-moss-500">
          Wilds
        </p>
      </div>
    </header>
    <main class="mx-auto max-w-5xl px-4 py-8">
      <RouterView />
    </main>
  </div>
</template>
