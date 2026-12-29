import { supabase } from '../lib/supabase'
import { createAppStore } from './index'
import {
  createHabitSupabase,
  savePreferencesSupabase,
  toggleCompletionSupabase
} from './supabaseWritesSlice'
import { setSession } from './slices/authSlice'

describe('Supabase write operations', () => {
  beforeEach(() => {
    window.localStorage.clear()
    jest.clearAllMocks()
  })

  it('maps the UI-only all filter to a supported preference value', async () => {
    const appStore = createAppStore()
    appStore.dispatch(
      setSession({
        access_token: 'token',
        refresh_token: 'refresh',
        expires_in: 3600,
        token_type: 'bearer',
        user: {
          id: 'user-1',
          email: 'maria@example.com',
          user_metadata: { name: 'Maria' },
          app_metadata: {},
          aud: 'authenticated',
          created_at: '2025-01-01T00:00:00.000Z'
        }
      })
    )

    const upsertedPreferences: any[] = []
    const query: any = {
      upsert: jest.fn((value: unknown) => {
        upsertedPreferences.push(value)
        return query
      }),
      then: (resolve: (value: unknown) => unknown) =>
        Promise.resolve({ data: null, error: null }).then(resolve)
    }
    ;(supabase.from as jest.Mock).mockImplementation(() => query)

    await appStore.dispatch(
      savePreferencesSupabase({
        searchQuery: '',
        habitFilter: 'all',
        habitSort: 'createdAt'
      })
    )

    expect(upsertedPreferences[0]).toMatchObject({
      habit_filter: 'active'
    })
  })

  it('creates a habit with user_id and local completion date', async () => {
    const appStore = createAppStore()
    appStore.dispatch(
      setSession({
        access_token: 'token',
        refresh_token: 'refresh',
        expires_in: 3600,
        token_type: 'bearer',
        user: {
          id: 'user-1',
          email: 'maria@example.com',
          user_metadata: { name: 'Maria' },
          app_metadata: {},
          aud: 'authenticated',
          created_at: '2025-01-01T00:00:00.000Z'
        }
      })
    )

    const insertedHabit: any[] = []
    const query: any = {
      insert: jest.fn((value: unknown) => {
        insertedHabit.push(value)
        return query
      }),
      select: jest.fn(() => query),
      single: jest.fn(async () => ({ data: null, error: null })),
      delete: jest.fn(() => query),
      eq: jest.fn(() => query),
      upsert: jest.fn(() => query),
      update: jest.fn(() => query),
      then: (resolve: (value: unknown) => unknown) =>
        Promise.resolve({ data: null, error: null }).then(resolve)
    }
    ;(supabase.from as jest.Mock).mockImplementation(() => query)

    await appStore.dispatch(
      createHabitSupabase({
        id: '11111111-1111-4111-8111-111111111111',
        name: 'Ler',
        color: '#4CAF50',
        daysOfWeek: ['monday'],
        createdAt: '2025-01-01T00:00:00.000Z',
        status: 'active'
      })
    )

    expect(insertedHabit[0]).toMatchObject({
      id: '11111111-1111-4111-8111-111111111111',
      user_id: 'user-1'
    })
    expect(insertedHabit[1]).toEqual([
      { habit_id: '11111111-1111-4111-8111-111111111111', weekday: 'monday' }
    ])
  })

  it('prevents duplicate completion writes while one is in flight', async () => {
    let resolveRange: ((value: unknown) => void) | undefined
    const query: any = {
      upsert: jest.fn(() => query),
      delete: jest.fn(() => query),
      eq: jest.fn(() => query),
      then: (resolve: (value: unknown) => unknown) => {
        resolveRange = resolve
        return Promise.resolve({ data: null, error: null }).then(resolve)
      }
    }
    ;(supabase.from as jest.Mock).mockImplementation(() => query)
    const appStore = createAppStore()
    appStore.dispatch(
      setSession({
        access_token: 'token',
        refresh_token: 'refresh',
        expires_in: 3600,
        token_type: 'bearer',
        user: {
          id: 'user-1',
          email: 'maria@example.com',
          user_metadata: {},
          app_metadata: {},
          aud: 'authenticated',
          created_at: '2025-01-01T00:00:00.000Z'
        }
      })
    )
    const payload = {
      habitId: 'habit-1',
      habitName: 'Ler',
      date: '2025-01-02' as const,
      completed: true
    }

    const first = appStore.dispatch(toggleCompletionSupabase(payload))
    const second = appStore.dispatch(toggleCompletionSupabase(payload))
    await Promise.all([first, second])

    expect(resolveRange).toBeDefined()
    expect(appStore.getState().completions).toEqual([
      {
        id: expect.any(String),
        habitId: 'habit-1',
        date: '2025-01-02'
      }
    ])
  })
})
