import '@testing-library/jest-dom'

jest.mock('./lib/supabase', () => ({
  supabaseConfigError: null,
  supabase: {
    auth: {
      getSession: jest.fn(),
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } }
      }))
    },
    from: jest.fn(() => {
      const result = { data: null, error: null }
      const query: any = {
        insert: jest.fn(() => query),
        update: jest.fn(() => query),
        upsert: jest.fn(() => query),
        delete: jest.fn(() => query),
        select: jest.fn(() => query),
        eq: jest.fn(() => query),
        in: jest.fn(() => query),
        order: jest.fn(() => query),
        range: jest.fn(async () => ({ data: [], error: null })),
        maybeSingle: jest.fn(async () => ({ data: null, error: null })),
        single: jest.fn(async () => result),
        then: (
          resolve: (value: typeof result) => unknown,
          reject?: (reason: unknown) => unknown
        ) => Promise.resolve(result).then(resolve, reject)
      }
      return query
    })
  }
}))
