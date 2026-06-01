<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useQuery, useSubscription } from '@vue/apollo-composable'
import {
  BLOG_POSTS_QUERY,
  BLOG_PUBLISHED_SUBSCRIPTION,
} from '@/graphql/operations'

type BlogPost = {
  id: string
  content: string
  createdAt: string
  author: {
    id: string
    name: string
    email: string
  }
}

type BlogPostsResult = {
  blogPosts: BlogPost[]
}

type BlogPublishedResult = {
  blogPublished?: BlogPost
}

const posts = ref<BlogPost[]>([])
const { result, loading, error, refetch } =
  useQuery<BlogPostsResult>(BLOG_POSTS_QUERY)
const { result: publishedResult } = useSubscription<BlogPublishedResult>(
  BLOG_PUBLISHED_SUBSCRIPTION,
)

const sortedPosts = computed(() => posts.value)

watch(
  result,
  (value) => {
    posts.value = value?.blogPosts ?? []
  },
  { immediate: true },
)

watch(publishedResult, (value) => {
  const post = value?.blogPublished

  if (!post || posts.value.some((existingPost) => existingPost.id === post.id)) {
    return
  }

  posts.value = [post, ...posts.value]
})

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}
</script>

<template>
  <main class="page">
    <section class="hero-card">
      <div>
        <p class="eyebrow">Real-time team feed</p>
        <h1>Publish plain-text blog posts and see updates instantly.</h1>
      </div>
      <RouterLink class="primary-action" to="/posts/new">Write a post</RouterLink>
    </section>

    <section class="feed-card">
      <div class="section-heading">
        <h2>Latest Posts</h2>
        <button type="button" class="secondary-button" @click="refetch()">Refresh</button>
      </div>

      <p v-if="loading" class="muted">Loading posts...</p>
      <p v-else-if="error" class="error">{{ error.message }}</p>
      <p v-else-if="sortedPosts.length === 0" class="muted">
        No posts yet. Be the first to publish one.
      </p>

      <article v-for="post in sortedPosts" :key="post.id" class="post-card">
        <header>
          <div>
            <strong>{{ post.author.name }}</strong>
            <span>{{ post.author.email }}</span>
          </div>
          <time :datetime="post.createdAt">{{ formatDate(post.createdAt) }}</time>
        </header>
        <p>{{ post.content }}</p>
      </article>
    </section>
  </main>
</template>

<style scoped>
.page {
  display: grid;
  gap: 1.5rem;
}

.hero-card,
.feed-card,
.post-card {
  border: 1px solid var(--color-border);
  border-radius: 18px;
  background: var(--color-background-soft);
  padding: 1.5rem;
}

.hero-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.eyebrow {
  color: #15803d;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h1,
h2 {
  color: var(--color-heading);
  font-weight: 800;
}

h1 {
  font-size: clamp(2rem, 5vw, 3.5rem);
  line-height: 1.05;
  max-width: 760px;
}

.primary-action,
.secondary-button {
  border-radius: 999px;
  cursor: pointer;
  font-weight: 800;
  padding: 0.75rem 1rem;
}

.primary-action {
  background: #16a34a;
  color: white;
}

.secondary-button {
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: var(--color-heading);
}

.section-heading,
.post-card header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.feed-card {
  display: grid;
  gap: 1rem;
}

.post-card {
  background: var(--color-background);
}

.post-card header {
  margin-bottom: 1rem;
}

.post-card strong,
.post-card span {
  display: block;
}

.post-card strong {
  color: var(--color-heading);
  font-weight: 800;
}

.post-card time,
.post-card span,
.muted {
  color: var(--color-text);
}

.post-card p {
  color: var(--color-heading);
  white-space: pre-wrap;
}

.error {
  color: #b91c1c;
  font-weight: 700;
}

@media (max-width: 720px) {
  .hero-card,
  .section-heading,
  .post-card header {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
