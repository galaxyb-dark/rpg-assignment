<script setup lang="ts">
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { computed, ref, watch } from 'vue'
import { useSubscription } from '@vue/apollo-composable'
import { BLOG_PUBLISHED_SUBSCRIPTION } from './graphql/operations'
import { useAuth } from './stores/auth'

type BlogPublishedResult = {
  blogPublished?: {
    id: string
    content: string
    author: {
      name: string
    }
  }
}

type Notification = {
  id: string
  message: string
}

const { currentUser, isAuthenticated, clearSession } = useAuth()
const router = useRouter()
const notifications = ref<Notification[]>([])
const { result: publishedResult } = useSubscription<BlogPublishedResult>(
  BLOG_PUBLISHED_SUBSCRIPTION,
)

const displayName = computed(() => currentUser.value?.name ?? 'Guest')

watch(publishedResult, (value) => {
  const post = value?.blogPublished

  if (!post) {
    return
  }

  const notification = {
    id: `${post.id}-${Date.now()}`,
    message: `${post.author.name} published a new blog post.`,
  }

  notifications.value = [notification, ...notifications.value].slice(0, 3)
  window.setTimeout(() => dismissNotification(notification.id), 6000)
})

async function logout() {
  clearSession()
  await router.push({ name: 'login' })
}

function dismissNotification(id: string) {
  notifications.value = notifications.value.filter(
    (notification) => notification.id !== id,
  )
}
</script>

<template>
  <div class="app-shell">
    <header class="site-header">
      <RouterLink class="brand" to="/">RPG Blog</RouterLink>

      <nav class="nav-links">
        <RouterLink v-if="isAuthenticated" to="/">Feed</RouterLink>
        <RouterLink v-if="isAuthenticated" to="/posts/new">Write</RouterLink>
        <RouterLink v-if="!isAuthenticated" to="/login">Login</RouterLink>
        <RouterLink v-if="!isAuthenticated" to="/register">Register</RouterLink>
      </nav>

      <div v-if="isAuthenticated" class="account">
        <span>{{ displayName }}</span>
        <button type="button" class="link-button" @click="logout">Logout</button>
      </div>
    </header>

    <div class="notifications" aria-live="polite">
      <button
        v-for="notification in notifications"
        :key="notification.id"
        type="button"
        class="notification"
        @click="dismissNotification(notification.id)"
      >
        {{ notification.message }}
      </button>
    </div>

    <RouterView />
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
}

.site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 0 2rem;
}

.brand {
  color: var(--color-heading);
  font-size: 1.35rem;
  font-weight: 700;
}

.nav-links,
.account {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.nav-links a {
  color: var(--color-text);
  font-weight: 600;
}

.router-link-active {
  color: #15803d;
}

.link-button {
  border: 0;
  background: transparent;
  color: #15803d;
  cursor: pointer;
  font: inherit;
  font-weight: 700;
  padding: 0;
}

.notifications {
  position: fixed;
  right: 1rem;
  top: 1rem;
  z-index: 10;
  display: grid;
  gap: 0.75rem;
  max-width: 320px;
}

.notification {
  border: 1px solid #bbf7d0;
  border-radius: 12px;
  background: #f0fdf4;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.12);
  color: #166534;
  cursor: pointer;
  padding: 0.9rem 1rem;
  text-align: left;
}

@media (max-width: 720px) {
  .site-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .notifications {
    left: 1rem;
    right: 1rem;
  }
}
</style>
