export type AuthLoadGate = {
  shouldLoad: (userId: string) => boolean
  markLoaded: (userId: string) => void
  reset: () => void
}

export const createAuthLoadGate = (): AuthLoadGate => {
  let loadedUserId: string | null = null
  let loadingUserId: string | null = null

  return {
    shouldLoad(userId: string) {
      if (loadedUserId === userId || loadingUserId === userId) return false
      loadingUserId = userId
      return true
    },
    markLoaded(userId: string) {
      loadedUserId = userId
      if (loadingUserId === userId) loadingUserId = null
    },
    reset() {
      loadedUserId = null
      loadingUserId = null
    }
  }
}
