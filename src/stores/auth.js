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

  let initPromise = null

  async function init() {
    // Idempotent + concurrency-safe: init() may be called from both the router
    // guard and App.vue on mount. Share a single in-flight promise so we never
    // register the onAuthStateChange listener twice.
    if (initPromise) return initPromise

    initPromise = (async () => {
      // 1. Try getSession() immediately — reads from localStorage/memory.
      let sess = (await supabase.auth.getSession()).data?.session

      // 2. On an OAuth redirect the client may still be exchanging the code/token.
      //    Poll getSession() briefly until the session materializes. Covers both
      //    the implicit flow (#access_token) and the default PKCE flow (?code=).
      const hash = window.location.hash
      const search = window.location.search
      const isOAuthRedirect =
        hash.includes('access_token=') ||
        hash.includes('refresh_token=') ||
        search.includes('code=')

      if (!sess && isOAuthRedirect) {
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
