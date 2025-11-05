<template>
  <nav class="flex items-center justify-end gap-2" aria-label="Pagination">
    <!-- Previous button -->
    <button
      type="button"
      class="min-w-[36px] h-9 px-2 inline-flex items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
      :disabled="currentPageComputed === 1"
      @click="goToPage(currentPageComputed - 1)"
      aria-label="Previous page"
    >
      <span class="select-none">Previous</span>
    </button>

    <!-- Page items -->
    <template v-for="(item, idx) in items" :key="idx">
      <button
        v-if="item.type === 'page'"
        type="button"
        :aria-current="item.page === currentPageComputed ? 'page' : undefined"
        class="min-w-[36px] h-9 px-3 inline-flex items-center justify-center rounded-md border text-sm"
        :class="item.page === currentPageComputed
          ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
          : 'border-gray-200 text-gray-700 hover:bg-gray-50'"
        @click="goToPage(item.page)"
      >
        {{ item.page }}
      </button>

      <span
        v-else
        class="min-w-[36px] h-9 px-3 inline-flex items-center justify-center rounded-md border border-transparent text-gray-400 select-none"
        aria-hidden="true"
      >
        …
      </span>
    </template>

    <!-- Next button -->
    <button
      type="button"
      class="min-w-[36px] h-9 px-2 inline-flex items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
      :disabled="currentPageComputed === totalPages"
      @click="goToPage(currentPageComputed + 1)"
      aria-label="Next page"
    >
      <span class="select-none">Next</span>
    </button>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  total: number
  pageSize?: number
  currentPage?: number
  siblingCount?: number
  boundaryCount?: number
}

const props = withDefaults(defineProps<Props>(), {
  pageSize: 10,
  currentPage: 1,
  siblingCount: 1,
  boundaryCount: 1,
})

const emit = defineEmits<{
  (e: 'update:currentPage', value: number): void
}>()

const totalPages = computed(() => {
  const pages = Math.max(1, Math.ceil(props.total / props.pageSize))
  return pages
})

const currentPageComputed = computed(() => {
  return clamp(props.currentPage ?? 1, 1, totalPages.value)
})

function clamp(n: number, min: number, max: number) {
  return Math.min(Math.max(n, min), max)
}

function goToPage(page: number) {
  const next = clamp(page, 1, totalPages.value)
  if (next !== props.currentPage) emit('update:currentPage', next)
}

// Build pagination items with ellipses
const items = computed(() => buildPagination(
  totalPages.value,
  currentPageComputed.value,
  props.siblingCount,
  props.boundaryCount,
))

function buildPagination(
  totalPages: number,
  currentPage: number,
  siblingCount = 1,
  boundaryCount = 1,
): Array<{ type: 'page'; page: number } | { type: 'ellipsis' }> {
  const range = (start: number, end: number) =>
    Array.from({ length: end - start + 1 }, (_, i) => start + i)

  if (totalPages <= 0) return []

  const firstPages = range(1, Math.min(boundaryCount, totalPages))
  const lastPages = range(
    Math.max(totalPages - boundaryCount + 1, boundaryCount + 1),
    totalPages,
  )

  const start = Math.max(
    Math.min(
      currentPage - siblingCount,
      totalPages - boundaryCount - siblingCount * 2 - 1,
    ),
    boundaryCount + 2,
  )
  const end = Math.min(
    Math.max(
      currentPage + siblingCount,
      boundaryCount + siblingCount * 2 + 2,
    ),
    totalPages - boundaryCount - 1,
  )

  const middle = start <= end ? range(start, end) : []

  const showLeftEllipsis = start > boundaryCount + 2
  const showRightEllipsis = end < totalPages - (boundaryCount + 1)

  const result: Array<{ type: 'page'; page: number } | { type: 'ellipsis' }> = []

  for (const p of firstPages) result.push({ type: 'page', page: p })
  if (showLeftEllipsis) result.push({ type: 'ellipsis' })
  for (const p of middle) result.push({ type: 'page', page: p })
  if (showRightEllipsis) result.push({ type: 'ellipsis' })
  for (const p of lastPages) if (!firstPages.includes(p)) result.push({ type: 'page', page: p })

  // Deduplicate while preserving order
  const seen = new Set<string>()
  return result.filter((item) => {
    const key = item.type === 'page' ? `p-${item.page}` : 'e'
    if (item.type === 'ellipsis' && seen.has('e')) return true // allow multiple ellipses
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
</script>
