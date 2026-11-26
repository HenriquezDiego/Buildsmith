<script setup lang="ts">
import { RouterView } from "vue-router";
</script>

<template>
  <div class="min-h-screen bg-[radial-gradient(ellipse_at_top,#1a1f26_0%,#0a0c0e_55%)] text-bone-100">
    <header class="border-b border-gold-600/35 bg-ink-900/80 px-4 py-4 backdrop-blur-sm">
      <div class="mx-auto flex max-w-6xl items-baseline justify-between gap-4">
        <p class="font-display text-3xl tracking-[0.12em] text-gold-400 md:text-4xl">
          Buildsmith
        </p>
        <p class="text-[10px] uppercase tracking-[0.35em] text-bone-300">
          Wilds
        </p>
      </div>
    </header>
    <main class="mx-auto max-w-6xl px-4 py-6 md:py-8">
      <RouterView />
    </main>
  </div>
</template>
