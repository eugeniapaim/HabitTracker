import { supabase } from '../lib/supabase'
import { createAppStore } from './index'
import {
  declineMigration,
  getMigrationMapKey,
  inspectLegacyMigration,
  migrateLegacyState
} from './migration'
import { PersistedState, STORAGE_KEY, writePersistedState } from './persistence'
import { demoHabits } from './demoData'

const legacyHabitId = 'old-habit-id'

const createLegacyState = (): PersistedState => ({
  habits: [
    {
      id: legacyHabitId,
      name: 'Migração',
      description: 'Teste',
      color: '#4CAF50',
      daysOfWeek: ['monday'],
      createdAt: '2024-01-01T00:00:00.000Z',
      status: 'active' as const
    }
  ],
  completions: [
    {
      id: 'old-completion-id',
      habitId: legacyHabitId,
      date: '2024-01-02' as const
    }
  ],
  filters: {
    searchQuery: 'mig',
    habitFilter: 'active' as const,
    habitSort: 'name' as const
  },
  notifications: {
    items: [
      {
        id: 'old-notification-id',
        type: 'completion' as const,
        habitId: legacyHabitId,
        habitName: 'Migração',
        date: '2024-01-02' as const,
        createdAt: '2024-01-02T10:00:00.000Z',
        read: false
      }
    ],
    readIds: []
  },
  profile: { name: 'Maria Migrada' }
})

const mockSupabase = (
  options: {
    failTable?: string
  } = {}
) => {
  ;(supabase.from as jest.Mock).mockImplementation((table: string) => {
    const result =
      options.failTable === table
        ? { data: null, error: { message: 'Falha simulada' } }
        : { data: null, error: null }
    const query: any = {
      select: jest.fn(() => query),
      eq: jest.fn(() => query),
      in: jest.fn(() => query),
      order: jest.fn(() => query),
      range: jest.fn(async () => ({
        data: [],
        error:
          options.failTable === table ? { message: 'Falha simulada' } : null
      })),
      maybeSingle: jest.fn(async () => result),
      upsert: jest.fn(() => {
        if (options.failTable === table) {
          return Promise.resolve(result)
        }
        return Promise.resolve(result)
      }),
      update: jest.fn(() => Promise.resolve(result)),
      delete: jest.fn(() => Promise.resolve(result)),
      insert: jest.fn(() => Promise.resolve(result)),
      then: (
        resolve: (value: typeof result) => unknown,
        reject?: (reason: unknown) => unknown
      ) => Promise.resolve(result).then(resolve, reject)
    }
    return query
  })
}

describe('legacy localStorage migration', () => {
  beforeEach(() => {
    window.localStorage.clear()
    jest.clearAllMocks()
  })

  it('detects eligible habits and asks for account confirmation', async () => {
    writePersistedState(createLegacyState())
    mockSupabase()
    const appStore = createAppStore()

    await appStore.dispatch(
      inspectLegacyMigration({
        userId: 'user-1',
        accountLabel: 'maria@example.com'
      })
    )

    expect(appStore.getState().migration.open).toBe(true)
    expect(appStore.getState().migration.habitCount).toBe(1)
    expect(appStore.getState().migration.accountLabel).toBe('maria@example.com')
  })

  it('does not offer migration for untouched demonstration habits', async () => {
    writePersistedState({
      ...createLegacyState(),
      habits: demoHabits,
      completions: [],
      notifications: { items: [], readIds: [] }
    })
    mockSupabase()
    const appStore = createAppStore()

    await appStore.dispatch(
      inspectLegacyMigration({
        userId: 'user-1',
        accountLabel: 'maria@example.com'
      })
    )

    expect(appStore.getState().migration.open).toBe(false)
  })

  it('keeps localStorage when migration is declined', () => {
    writePersistedState(createLegacyState())
    const appStore = createAppStore()

    appStore.dispatch(declineMigration())

    expect(appStore.getState().migration.open).toBe(false)
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull()
  })

  it('keeps localStorage and mapping when migration fails', async () => {
    writePersistedState(createLegacyState())
    mockSupabase({ failTable: 'habits' })
    const appStore = createAppStore()

    await appStore.dispatch(
      migrateLegacyState({
        userId: 'user-1',
        accountLabel: 'maria@example.com'
      })
    )

    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull()
    expect(
      window.localStorage.getItem(getMigrationMapKey('user-1'))
    ).not.toBeNull()
    expect(appStore.getState().migration.error).toContain('migração falhou')
  })

  it('removes legacy localStorage only after a successful migration', async () => {
    writePersistedState(createLegacyState())
    mockSupabase()
    const appStore = createAppStore()

    await appStore.dispatch(
      migrateLegacyState({
        userId: 'user-1',
        accountLabel: 'maria@example.com'
      })
    )

    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull()
    const mapping = JSON.parse(
      window.localStorage.getItem(getMigrationMapKey('user-1')) ?? '{}'
    )
    expect(mapping.habits[legacyHabitId]).toMatch(/^[0-9a-f-]{36}$/i)
  })
})
