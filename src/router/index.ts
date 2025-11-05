import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { left: 0, top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'Articles',
      component: () => import('../views/ArticlesList.vue'),
      meta: { title: 'Innoscripta News Aggrigator' },
    },
    {
      path: '/articles/:id',
      name: 'ArticleView',
      component: () => import('../views/ArticleView.vue'),
      meta: { title: 'View Article' },
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

export default router

router.beforeEach((to, from, next) => {
  document.title = to.meta.title ? String(to.meta.title) : 'Innoscripta News Aggrigator'
  next()
})
