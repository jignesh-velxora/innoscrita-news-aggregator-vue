<template>
  <simple-layout>
    <div class="space-y-4">
      <button class="text-sm text-blue-600 hover:underline" @click="$router.back()">← Back</button>
      <div v-if="loading" class="text-sm text-gray-500">Loading...</div>
      <div v-else-if="!article" class="text-sm text-gray-500">Article not found.</div>
      <div v-else class="space-y-3">
        <h2 class="text-2xl font-semibold">{{ article.title }}</h2>
        <div class="text-sm text-gray-500">{{ article.source || article.source_name }} • {{ formatDate(article.published_at || article.publishedAt) }}</div>
        <div class="prose max-w-none" v-html="article.description || article.content"></div>
        <div class="pt-2">
          <a v-if="article.url" :href="article.url" target="_blank" class="text-blue-600 hover:underline">Read original</a>
        </div>
      </div>
    </div>
  </simple-layout>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import SimpleLayout from '@/components/layout/SimpleLayout.vue'

const route = useRoute()
const id = route.params.id as string
const article = ref<any>((route as any).state?.article || null)
const loading = ref(false)

const fetchIfNeeded = async () => {
  if (article.value || !id) return
  loading.value = true
  try {
    const res = await fetch(`http://innoscripta.test/api/articles/${id}`)
    if (res.ok) {
      article.value = await res.json()
      if (article.value && article.value.data) article.value = article.value.data
    }
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const formatDate = (d?: string) => {
  if (!d) return ''
  const dt = new Date(d)
  if (isNaN(dt.getTime())) return d
  return dt.toLocaleString()
}

onMounted(fetchIfNeeded)
</script>
