import { computed, ref } from 'vue'

const TOKEN_KEY = 'rpg.auth.token'
const USER_KEY = 'rpg.auth.user'

export type AuthUser = {
  id: string
  name: string
  email: string
}

export type AuthPayload = {
  accessToken: string
  user: AuthUser
}

const token = ref<string | null>(localStorage.getItem(TOKEN_KEY))
const currentUser = ref<AuthUser | null>(readStoredUser())

function readStoredUser(): AuthUser | null {
  const storedUser = localStorage.getItem(USER_KEY)

  if (!storedUser) {
    return null
  }

  try {
    return JSON.parse(storedUser) as AuthUser
  } catch {
    localStorage.removeItem(USER_KEY)
    return null
  }
}

export function getAuthToken(): string | null {
  return token.value
}

export function setSession(payload: AuthPayload) {
  token.value = payload.accessToken
  currentUser.value = payload.user
  localStorage.setItem(TOKEN_KEY, payload.accessToken)
  localStorage.setItem(USER_KEY, JSON.stringify(payload.user))
}

export function clearSession() {
  token.value = null
  currentUser.value = null
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function useAuth() {
  return {
    token,
    currentUser,
    isAuthenticated: computed(() => Boolean(token.value)),
    setSession,
    clearSession,
  }
}
