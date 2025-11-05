<template>
  <simple-layout>
    <div class="flex flex-col gap-4">
      <div class="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div class="flex gap-2">
          <input v-model="search" @keyup.enter="applySearch" type="text" placeholder="Search articles..." class="w-64 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          <button @click="applySearch" class="rounded-md bg-blue-600 text-white px-3 py-2 text-sm hover:bg-blue-700">Search</button>
          <button @click="refreshArticles" :disabled="loading" class="inline-flex items-center gap-2 rounded-md bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 px-3 py-2 text-sm hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-60 disabled:cursor-not-allowed">
            <svg v-if="loading" class="animate-spin h-4 w-4 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
            </svg>
            <span>Refresh</span>
          </button>
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm">Per page</label>
          <select v-model.number="perPage" @change="goToPage(1)" class="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-2 py-1 text-sm">
            <option :value="10">10</option>
            <option :value="25">25</option>
            <option :value="50">50</option>
          </select>
        </div>
      </div>

      <div class="relative overflow-x-auto border border-gray-200 dark:border-gray-800 rounded-lg">
        <!-- overlay while loading or refreshing -->
        <div v-if="tableLoading" class="absolute inset-0 bg-white/60 dark:bg-gray-900/50 flex items-center justify-center z-20">
          <div class="flex items-center gap-3 text-gray-700 dark:text-gray-200">
            <svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
            </svg>
            <span class="text-sm">Loading…</span>
          </div>
        </div>
        <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
          <thead class="bg-gray-50 dark:bg-gray-800/50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer" @click="toggleSort('title')">Title <SortIcon :field="'title'" :sortBy="sortBy" :sortDir="sortDir" /></th>
              <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer" @click="toggleSort('source')">Source <SortIcon :field="'source'" :sortBy="sortBy" :sortDir="sortDir" /></th>
              <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer" @click="toggleSort('author')">Author <SortIcon :field="'author'" :sortBy="sortBy" :sortDir="sortDir" /></th>
              <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer" @click="toggleSort('published_at')">Published <SortIcon :field="'published_at'" :sortBy="sortBy" :sortDir="sortDir" /></th>
              <th class="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 dark:divide-gray-800 bg-white dark:bg-gray-900">
            <tr v-for="a in articles" :key="a.id">
              <td class="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">{{ a.title }}</td>
              <td class="px-4 py-3 text-sm">{{ a.source || a.source_name }}</td>
              <td class="px-4 py-3 text-sm">{{ a.author }}</td>
              <td class="px-4 py-3 text-sm">{{ formatDate(a.published_at || a.publishedAt) }}</td>
              <td class="px-4 py-3 text-sm text-right">
                <router-link :to="{ name: 'ArticleView', params: { id: a.id }, state: { article: a } }" class="text-blue-600 hover:underline">View</router-link>
              </td>
            </tr>
            <tr v-if="!loading && articles.length === 0">
              <td colspan="5" class="px-4 py-6 text-center text-sm text-gray-500">No articles found.</td>
            </tr>
            <tr v-if="loading">
              <td colspan="5" class="px-4 py-6 text-center text-sm text-gray-500">Loading...</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div class="text-sm text-gray-500">Showing {{ startItem }} to {{ endItem }} of {{ total }} entries</div>
        <Pagination
          :total="total"
          :page-size="perPage"
          v-model:currentPage="page"
          :sibling-count="1"
          :boundary-count="1"
          @update:currentPage="goToPage"
        />
      </div>
    </div>
  </simple-layout>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch, computed } from 'vue'
import SimpleLayout from '@/components/layout/SimpleLayout.vue'
import Pagination from '@/components/common/Pagination.vue'
import { useRoute } from 'vue-router'

const API_BASE = 'http://innoscripta.test/api/articles'

const loading = ref(false)
const refreshLoading = ref(false)
const tableLoading = computed(() => loading.value || refreshLoading.value)
const articles = ref<any[]>([])
const page = ref(1)
const perPage = ref(10)
const total = ref(0)
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / perPage.value)))
const startItem = computed(() => (total.value === 0 ? 0 : (page.value - 1) * perPage.value + 1))
const endItem = computed(() => Math.min(page.value * perPage.value, total.value))
const search = ref('')
const sortBy = ref('published_at')
const sortDir = ref<'asc' | 'desc'>('desc')

const fetchArticles = async () => {
  loading.value = true
  try {
    const url = new URL(API_BASE)
    url.searchParams.set('page', String(page.value))
    url.searchParams.set('per_page', String(perPage.value))
    if (search.value) url.searchParams.set('search', search.value)
    if (sortBy.value) url.searchParams.set('sort_by', sortBy.value)
    if (sortDir.value) url.searchParams.set('sort_dir', sortDir.value)

    const res = await fetch(url.toString())
    const json = await res.json()
    // Try to support both Laravel pagination shapes
    if (Array.isArray(json.data) && json.meta) {
      articles.value = json.data
      total.value = json.meta.total ?? json.total ?? json.meta.pagination?.total ?? json.data.length
      page.value = json.meta.current_page ?? page.value
      perPage.value = json.meta.per_page ?? perPage.value
    } else if (Array.isArray(json.items)) {
      articles.value = json.items
      total.value = json.total || json.count || json.items.length
    } else if (Array.isArray(json)) {
      articles.value = json
      total.value = json.length
    } else {
      articles.value = json.data || []
      total.value = json.total || json.data?.length || 0
    }
  } catch (e) {
    console.error('Failed to fetch articles', e)
  } finally {
    loading.value = false
  }
}

const applySearch = () => {
  page.value = 1
  fetchArticles()
}

const goToPage = (p: number) => {
  page.value = Math.min(Math.max(1, p), totalPages.value)
  fetchArticles()
}

const toggleSort = (field: string) => {
  if (sortBy.value === field) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortBy.value = field
    sortDir.value = 'asc'
  }
  fetchArticles()
}

const refreshArticles = async () => {
  if (refreshLoading.value || loading.value) return
  refreshLoading.value = true
  try {
    await fetch('http://innoscripta.test/api/articles/refresh', { method: 'POST' })
  } catch (e) {
    // if POST not allowed, try GET silently
    try { await fetch('http://innoscripta.test/api/articles/refresh') } catch {}
  } finally {
    try {
      await fetchArticles()
    } finally {
      setTimeout(() => { refreshLoading.value = false }, 150)
    }
  }
}

const formatDate = (d?: string) => {
  if (!d) return ''
  const dt = new Date(d)
  if (isNaN(dt.getTime())) return d
  return dt.toLocaleString()
}

onMounted(() => {
  fetchArticles()
})

const SortIcon = (props: { field: string; sortBy: string; sortDir: 'asc'|'desc' }) => null
</script>
