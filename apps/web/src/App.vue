<script setup lang="ts">
import { RouterView } from "vue-router";
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[radial-gradient(ellipse_at_top,#1a1f26_0%,#0a0c0e_55%)] text-bone-100">
    <header class="border-b border-gold-600/20 bg-ink-900/75 px-4 py-3 backdrop-blur-sm">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-4">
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
        <a
          href="https://github.com/HenriquezDiego/Buildsmith"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 text-bone-300/75 no-underline transition-colors duration-200 hover:text-bone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-600/50"
          :aria-label="$t('home.githubProfile')"
          title="HenriquezDiego/Buildsmith"
        >
          <svg
            class="h-5 w-5"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"
            />
          </svg>
          <span class="text-[10px] uppercase tracking-[0.28em]">
            {{ $t("home.githubProfile") }}
          </span>
        </a>
      </div>
    </header>
    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:py-8">
      <RouterView />
    </main>
    <footer class="border-t border-gold-600/15 px-4 py-4">
      <div class="mx-auto flex max-w-6xl items-center gap-2 text-[11px] tracking-wide text-bone-300/70">
        <span>{{ $t("home.madeBy") }}</span>
        <a
          href="https://github.com/HenriquezDiego"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 text-bone-100/80 no-underline transition-colors duration-200 hover:text-gold-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-600/50"
        >
          <svg
            class="h-3.5 w-3.5"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"
            />
          </svg>
          HenriquezDiego
        </a>
      </div>
    </footer>
  </div>
</template>
