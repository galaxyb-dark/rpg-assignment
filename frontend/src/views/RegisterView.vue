<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useMutation } from '@vue/apollo-composable'
import { REGISTER_MUTATION } from '@/graphql/operations'
import { setSession, type AuthPayload } from '@/stores/auth'

type RegisterResult = {
  register: AuthPayload
}

const router = useRouter()
const form = reactive({
  name: '',
  email: '',
  password: '',
})

const { mutate, loading, error } =
  useMutation<RegisterResult>(REGISTER_MUTATION)

async function submit() {
  const result = await mutate({
    input: {
      name: form.name,
      email: form.email,
      password: form.password,
    },
  })

  if (result?.data?.register) {
    setSession(result.data.register)
    await router.push({ name: 'home' })
  }
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-card">
      <p class="eyebrow">Get started</p>
      <h1>Create an account to join the blog feed.</h1>

      <form @submit.prevent="submit">
        <label>
          Name
          <input v-model="form.name" type="text" autocomplete="name" minlength="2" required />
        </label>

        <label>
          Email
          <input v-model="form.email" type="email" autocomplete="email" required />
        </label>

        <label>
          Password
          <input
            v-model="form.password"
            type="password"
            autocomplete="new-password"
            minlength="8"
            required
          />
        </label>

        <p v-if="error" class="error">{{ error.message }}</p>

        <button type="submit" :disabled="loading">
          {{ loading ? 'Creating account...' : 'Create account' }}
        </button>
      </form>

      <p class="muted">
        Already registered?
        <RouterLink to="/login">Log in</RouterLink>
      </p>
    </section>
  </main>
</template>

<style scoped>
.auth-page {
  display: grid;
  min-height: 70vh;
  place-items: center;
}

.auth-card {
  border: 1px solid var(--color-border);
  border-radius: 20px;
  background: var(--color-background-soft);
  max-width: 460px;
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

form {
  display: grid;
  gap: 1rem;
}

label {
  color: var(--color-heading);
  display: grid;
  font-weight: 700;
  gap: 0.35rem;
}

input {
  border: 1px solid var(--color-border);
  border-radius: 12px;
  font: inherit;
  padding: 0.8rem 0.9rem;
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

.muted {
  margin-top: 1rem;
}
</style>
