<template>
  <div class="min-h-screen flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
    <header class="sticky top-0 w-full border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 z-50">
      <div class="mx-auto max-w-(--breakpoint-2xl) px-4 md:px-6 py-4">
        <h1 class="text-lg font-semibold">Innoscripta News Aggrigator</h1>
      </div>
    </header>
    <main class="flex-1 mx-auto w-full max-w-(--breakpoint-2xl) px-4 md:px-6 py-6">
      <slot />
    </main>
    <footer class="w-full border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      <div class="mx-auto max-w-(--breakpoint-2xl) px-4 md:px-6 py-4 text-sm text-gray-500">© Innoscripta</div>
    </footer>
  </div>
</template>

<script setup lang="ts">
</script>
