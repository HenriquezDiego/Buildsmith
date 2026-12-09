<script setup lang="ts">
import { RouterView } from "vue-router";
</script>

<template>
  <div class="min-h-screen bg-[radial-gradient(ellipse_at_top,#1a1f26_0%,#0a0c0e_55%)] text-bone-100">
    <header class="border-b border-gold-600/20 bg-ink-900/75 px-4 py-3 backdrop-blur-sm">
      <div class="mx-auto flex max-w-6xl items-center">
        <a
          href="/"
          class="group flex items-center gap-3 no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-600/50"
          aria-label="Buildsmith"
        >
          <img
            src="/brand-mark.svg?v=6"
            alt=""
            width="48"
            height="48"
            class="h-11 w-11 shrink-0 opacity-90 transition-opacity duration-300 group-hover:opacity-100 md:h-12 md:w-12"
          >
          <span class="font-display text-[1.4rem] tracking-[0.18em] text-bone-100/85 md:text-[1.65rem]">
            Buildsmith
          </span>
        </a>
      </div>
    </header>
    <main class="mx-auto max-w-6xl px-4 py-6 md:py-8">
      <RouterView />
    </main>
  </div>
</template>
