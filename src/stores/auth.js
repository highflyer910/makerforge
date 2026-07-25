import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '../lib/supabase'
import { useProfileStore } from './profile'

function getGoogleIdentityData(user) {
  if (!user?.identities) return {}
  const google = user.identities.find(i => i.provider === 'google')
  return google?.identity_data || {}
}

function getUserName(user, profileStore) {
  if (profileStore.displayName) return profileStore.displayName
  if (!user) return 'Maker'

  const meta = user.user_metadata || {}
  const googleData = getGoogleIdentityData(user)

  const name = meta.full_name
    || meta.name
    || meta.user_name
    || meta.preferred_username
    || googleData.full_name
    || googleData.name
    || googleData.user_name
    || googleData.email
    || meta.given_name
    || meta.family_name
    || user.email?.split('@')[0]

  return name || 'Maker'
}

function getUserAvatar(user, profileStore) {
  if (profileStore.avatarUrl) return profileStore.avatarUrl
  if (!user) return null

  const meta = user.user_metadata || {}
  const googleData = getGoogleIdentityData(user)

  return meta.avatar_url
    || meta.picture
    || meta.avatar
    || meta.image
    || googleData.avatar_url
    || googleData.picture
    || googleData.avatar
    || null
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const session = ref(null)
  const loading = ref(false)
  const initialized = ref(false)

  const isAuthenticated = computed(() => !!user.value)

  const userDisplayName = computed(() => {
    const profile = useProfileStore()
    return getUserName(user.value, profile)
  })

  const userAvatar = computed(() => {
    const profile = useProfileStore()
    return getUserAvatar(user.value, profile)
  })

  const userEmail = computed(() => user.value?.email || '')

  // Strip auth params (hash tokens or ?code) out of the URL after we've consumed
  // them, so they aren't left in browser history and don't get reprocessed.
  function cleanAuthParamsFromUrl() {
    window.history.replaceState({}, document.title, window.location.pathname)
  }

  // Google OAuth comes back via the implicit flow with tokens in the URL hash
  // (#access_token=...&refresh_token=...). The default PKCE client only looks for
  // ?code= and ignores the hash, so we consume it explicitly here.
  async function setSessionFromHash() {
    const params = new URLSearchParams(window.location.hash.slice(1))
    const access_token = params.get('access_token')
    const refresh_token = params.get('refresh_token')
    if (!access_token || !refresh_token) return null

    const { data, error } = await supabase.auth.setSession({ access_token, refresh_token })
    if (error) {
      console.error('[Auth] setSession from OAuth hash failed:', error)
      return null
    }
    cleanAuthParamsFromUrl()
    return data.session
  }

  let initPromise = null

  async function init() {
    // Idempotent + concurrency-safe: init() may be called from both the router
    // guard and App.vue on mount. Share a single in-flight promise so we never
    // register the onAuthStateChange listener twice.
    if (initPromise) return initPromise

    initPromise = (async () => {
      // 1. Try getSession() immediately — reads from localStorage/memory.
      let sess = (await supabase.auth.getSession()).data?.session

      // 2a. Implicit-flow OAuth redirect: consume the tokens from the URL hash.
      if (!sess && window.location.hash.includes('access_token=')) {
        sess = await setSessionFromHash()
      }

      // 2b. PKCE-flow OAuth redirect (?code=): the client auto-detects and
      //     exchanges it — poll getSession() briefly until the session lands.
      if (!sess && window.location.search.includes('code=')) {
        for (let i = 0; i < 30 && !sess; i++) {
          await new Promise(r => setTimeout(r, 150))
          sess = (await supabase.auth.getSession()).data?.session
        }
      }

      // 3. If we have a session, set user.
      if (sess?.user) {
        user.value = sess.user
        session.value = sess
      }

      // 4. Listen for future auth changes (sign in, sign out, token refresh).
      supabase.auth.onAuthStateChange((event, newSession) => {
        if (event === 'SIGNED_OUT') {
          user.value = null
          session.value = null
          useProfileStore().clearProfile()
        } else if (newSession?.user) {
          user.value = newSession.user
          session.value = newSession
        }
      })

      // 5. Initialize profile store.
      useProfileStore().init()

      initialized.value = true
    })()

    return initPromise
  }

  async function signUpWithEmail(email, password) {
    loading.value = true
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin },
      })
      if (error) throw error
      // When email confirmation is enabled there is no session until the user
      // clicks the link in their inbox.
      return { needsConfirmation: !data.session, data }
    } finally {
      loading.value = false
    }
  }

  async function signInWithEmail(email, password) {
    loading.value = true
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      return data
    } finally {
      loading.value = false
    }
  }

  async function signInWithGoogle() {
    loading.value = true
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      })
      if (error) throw error
      return data
    } catch (error) {
      console.error('[Auth] Google sign-in error:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  async function signOut() {
    loading.value = true
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      user.value = null
      session.value = null
      const profile = useProfileStore()
      profile.clearProfile()
    } catch (error) {
      console.error('[Auth] Sign out error:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  return {
    user,
    session,
    loading,
    initialized,
    isAuthenticated,
    userDisplayName,
    userAvatar,
    userEmail,
    init,
    signUpWithEmail,
    signInWithEmail,
    signInWithGoogle,
    signOut
  }
})
