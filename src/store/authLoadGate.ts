export type AuthLoadGate = {
  shouldLoad: (userId: string) => boolean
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
    reset() {
      loadedUserId = null
      loadingUserId = null
    }
  }
}
