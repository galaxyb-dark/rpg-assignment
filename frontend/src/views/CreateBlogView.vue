<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useMutation } from '@vue/apollo-composable'
import { CREATE_BLOG_POST_MUTATION } from '@/graphql/operations'

type CreateBlogPostResult = {
  createBlogPost: {
    id: string
  }
}

const router = useRouter()
const content = ref('')
const { mutate, loading, error } = useMutation<CreateBlogPostResult>(
  CREATE_BLOG_POST_MUTATION,
)

const remainingCharacters = computed(() => 2000 - content.value.length)

async function submit() {
  const result = await mutate({
    input: {
      content: content.value,
    },
  })

  if (result?.data?.createBlogPost) {
    content.value = ''
    await router.push({ name: 'home' })
  }
}
</script>

<template>
  <main class="page">
    <section class="compose-card">
      <p class="eyebrow">New blog post</p>
      <h1>Share a plain-text update with everyone.</h1>

      <form @submit.prevent="submit">
        <label>
          Post content
          <textarea
            v-model="content"
            maxlength="2000"
            minlength="1"
            placeholder="Write your update..."
            required
            rows="10"
          />
        </label>

        <div class="form-footer">
          <span>{{ remainingCharacters }} characters remaining</span>
          <button type="submit" :disabled="loading || !content.trim()">
            {{ loading ? 'Publishing...' : 'Publish post' }}
          </button>
        </div>

        <p v-if="error" class="error">{{ error.message }}</p>
      </form>
    </section>
  </main>
</template>

<style scoped>
.page {
  display: grid;
  place-items: start center;
}

.compose-card {
  border: 1px solid var(--color-border);
  border-radius: 20px;
  background: var(--color-background-soft);
  max-width: 760px;
  padding: 2rem;
  width: 100%;
}

.eyebrow {
  color: #15803d;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h1 {
  color: var(--color-heading);
  font-size: 2rem;
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 1.5rem;
}

form,
label {
  display: grid;
  gap: 1rem;
}

label {
  color: var(--color-heading);
  font-weight: 700;
}

textarea {
  border: 1px solid var(--color-border);
  border-radius: 14px;
  font: inherit;
  padding: 1rem;
  resize: vertical;
}

.form-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

button {
  border: 0;
  border-radius: 999px;
  background: #16a34a;
  color: white;
  cursor: pointer;
  font: inherit;
  font-weight: 800;
  padding: 0.85rem 1rem;
}

button:disabled {
  cursor: wait;
  opacity: 0.7;
}

.error {
  color: #b91c1c;
  font-weight: 700;
}

@media (max-width: 720px) {
  .form-footer {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
