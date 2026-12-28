import { supabase } from '../lib/supabase'
import { createAppStore } from './index'
import { clearSupabaseData, loadSupabaseData } from './supabaseDataSlice'

describe('Supabase data loading', () => {
  beforeEach(() => {
    window.localStorage.clear()
    jest.clearAllMocks()
  })

  it('maps habits, weekdays and preferences into Redux', async () => {
    const builder = (table: string) => {
      const query: any = {
        select: jest.fn(() => query),
        eq: jest.fn(() => query),
        in: jest.fn(() => query),
        order: jest.fn(() => query),
        range: jest.fn(async () => ({
          data:
            table === 'habits'
              ? [
                  {
                    id: 'habit-1',
                    name: 'Ler',
                    description: null,
                    color: '#4CAF50',
                    status: 'active',
                    created_at: '2025-01-01T00:00:00.000Z'
                  }
                ]
              : table === 'habit_weekdays'
              ? [{ habit_id: 'habit-1', weekday: 'monday' }]
              : table === 'habit_completions'
              ? [
                  {
                    id: 'completion-1',
                    habit_id: 'habit-1',
                    completion_date: '2025-01-02'
                  }
                ]
              : table === 'notifications'
              ? [
                  {
                    id: 'notification-1',
                    habit_id: 'habit-1',
                    habit_name: 'Ler',
                    completion_date: '2025-01-02',
                    created_at: '2025-01-02T10:00:00.000Z',
                    read: false
                  }
                ]
              : [],
          error: null
        })),
        maybeSingle: jest.fn(async () => ({
          data:
            table === 'profiles'
              ? { name: 'Maria' }
              : table === 'preference_settings'
              ? {
                  search_query: 'ler',
                  habit_filter: 'active',
                  habit_sort: 'name'
                }
              : null,
          error: null
        }))
      }
      return query
    }
    ;(supabase.from as jest.Mock).mockImplementation(builder)
    const appStore = createAppStore()

    await appStore.dispatch(loadSupabaseData({ id: 'user-1', name: 'Maria' }))

    expect(appStore.getState().habits[0]).toMatchObject({
      id: 'habit-1',
      name: 'Ler',
      daysOfWeek: ['monday'],
      createdAt: '2025-01-01T00:00:00.000Z'
    })
    expect(appStore.getState().completions).toHaveLength(1)
    expect(appStore.getState().notifications.items).toHaveLength(1)
    expect(appStore.getState().profile.name).toBe('Maria')
    expect(appStore.getState().filters).toMatchObject({
      searchQuery: 'ler',
      habitFilter: 'active',
      habitSort: 'name'
    })
  })

  it('clears all user data without touching localStorage', async () => {
    window.localStorage.setItem(
      'habit-tracker:redux-state:v1',
      JSON.stringify({ existing: 'migration' })
    )
    const appStore = createAppStore()

    await appStore.dispatch(clearSupabaseData())

    expect(appStore.getState().habits).toEqual([])
    expect(appStore.getState().completions).toEqual([])
    expect(appStore.getState().notifications.items).toEqual([])
    expect(
      window.localStorage.getItem('habit-tracker:redux-state:v1')
    ).not.toBeNull()
  })

  it('allows retrying the same load after an error', async () => {
    let attempts = 0
    const query: any = {
      select: jest.fn(() => query),
      eq: jest.fn(() => query),
      in: jest.fn(() => query),
      order: jest.fn(() => query),
      range: jest.fn(async () => {
        attempts += 1
        if (attempts === 1) {
          return { data: null, error: { message: 'Temporary failure' } }
        }
        return { data: [], error: null }
      }),
      maybeSingle: jest.fn(async () => ({ data: null, error: null }))
    }
    ;(supabase.from as jest.Mock).mockImplementation(() => query)
    const appStore = createAppStore()

    await appStore.dispatch(loadSupabaseData({ id: 'user-1', name: 'Maria' }))
    expect(appStore.getState().supabaseData.error).toContain(
      'Temporary failure'
    )

    await appStore.dispatch(loadSupabaseData({ id: 'user-1', name: 'Maria' }))
    expect(appStore.getState().supabaseData.loading).toBe(false)
    expect(appStore.getState().supabaseData.error).toBeNull()
  })
})
