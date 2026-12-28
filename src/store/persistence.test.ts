import { demoHabits } from './demoData'
import {
  readPersistedState,
  STORAGE_KEY,
  writePersistedState
} from './persistence'
import { createAppStore } from './index'
import { PersistedState } from './persistence'

const persistedState: PersistedState = {
  habits: demoHabits,
  completions: [
    {
      id: 'completion-1',
      habitId: 'demo-running',
      date: '2025-01-02'
    }
  ],
  filters: {},
  notifications: { items: [], readIds: [] },
  profile: { name: 'Rafael' }
}

describe('Redux state persistence', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('saves and restores habits and separate completion records', () => {
    writePersistedState(persistedState)

    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull()
    expect(readPersistedState()).toEqual(persistedState)
    expect(readPersistedState()?.habits[0]).not.toHaveProperty('completions')
    expect(readPersistedState()?.completions[0]).toEqual({
      id: 'completion-1',
      habitId: 'demo-running',
      date: '2025-01-02'
    })
  })

  it('returns no state when LocalStorage has no saved data', () => {
    expect(readPersistedState()).toBeUndefined()
  })

  it('rejects malformed saved data instead of replacing it with defaults', () => {
    window.localStorage.setItem(STORAGE_KEY, '{invalid')

    expect(() => readPersistedState()).toThrow(
      'Os dados salvos do Habit Tracker não são um JSON válido.'
    )
  })

  it('seeds only the first initialization and restores the saved state', () => {
    const firstStore = createAppStore(window.localStorage)
    const firstHabits = firstStore.getState().habits

    expect(firstHabits).toHaveLength(demoHabits.length)
    expect(readPersistedState()?.habits).toEqual(firstHabits)

    const restoredStore = createAppStore(window.localStorage)
    expect(restoredStore.getState()).toEqual(firstStore.getState())
  })

  it('does not replace an existing empty state with demonstration data', () => {
    const savedState = {
      ...persistedState,
      habits: [],
      completions: []
    }
    writePersistedState(savedState)

    const appStore = createAppStore(window.localStorage)

    expect(appStore.getState().habits).toEqual([])
    expect(appStore.getState().completions).toEqual([])
    expect(readPersistedState()).toEqual(savedState)
  })
})
