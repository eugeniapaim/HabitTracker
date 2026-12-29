import { Habit } from '../models/Habit'
import { HabitCompletion } from '../models/HabitCompletion'
import { createAppStore } from './index'
import { selectVisibleHabits } from './habitSelectors'
import { writePersistedState } from './persistence'
import {
  setHabitFilter,
  setHabitSort,
  setSearchQuery,
  setWeekdayFilter
} from './slices/filtersSlice'
import { addHabit, deleteHabit } from './slices/habitsSlice'

const today = '2025-01-06' as HabitCompletion['date']
const habits: Habit[] = [
  {
    id: 'running',
    name: 'Correr',
    color: '#111111',
    daysOfWeek: ['monday'],
    createdAt: '2025-01-02T00:00:00.000Z',
    status: 'active'
  },
  {
    id: 'reading',
    name: 'Ler',
    color: '#222222',
    daysOfWeek: ['monday'],
    createdAt: '2025-01-01T00:00:00.000Z',
    status: 'active'
  },
  {
    id: 'gym',
    name: 'Não hoje',
    color: '#333333',
    daysOfWeek: ['tuesday'],
    createdAt: '2025-01-03T00:00:00.000Z',
    status: 'active'
  },
  {
    id: 'archived',
    name: 'Arquivado',
    color: '#444444',
    daysOfWeek: ['monday'],
    createdAt: '2025-01-01T00:00:00.000Z',
    status: 'archived'
  }
]

const completions: HabitCompletion[] = [
  { id: 'running-today', habitId: 'running', date: today }
]

const createStore = () => {
  writePersistedState({
    habits,
    completions,
    filters: {},
    notifications: { items: [], readIds: [] },
    profile: { name: 'Rafael' }
  })
  return createAppStore(window.localStorage)
}

const getVisibleIds = (appStore: ReturnType<typeof createStore>) =>
  selectVisibleHabits(appStore.getState(), today, false).map(({ id }) => id)

describe('habit selectors', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('filters by completion, schedule, and archived status', () => {
    const appStore = createStore()

    appStore.dispatch(setHabitFilter('completed-today'))
    expect(getVisibleIds(appStore)).toEqual(['running'])

    appStore.dispatch(setHabitFilter('pending-today'))
    expect(getVisibleIds(appStore)).toEqual(['reading'])

    appStore.dispatch(setHabitFilter('archived'))
    expect(getVisibleIds(appStore)).toEqual(['archived'])
  })

  it('shows all active habits and combines status with weekday filters', () => {
    const appStore = createStore()

    appStore.dispatch(setHabitFilter('all'))
    appStore.dispatch(setWeekdayFilter('monday'))
    expect(getVisibleIds(appStore)).toEqual(['reading', 'running'])

    appStore.dispatch(setWeekdayFilter('tuesday'))
    expect(getVisibleIds(appStore)).toEqual(['gym'])
  })

  it('combines case-insensitive search with the selected filter', () => {
    const appStore = createStore()
    appStore.dispatch(setSearchQuery('CORRER'))
    appStore.dispatch(setHabitFilter('completed-today'))
    expect(getVisibleIds(appStore)).toEqual(['running'])

    appStore.dispatch(setHabitFilter('pending-today'))
    expect(getVisibleIds(appStore)).toEqual([])
  })

  it('sorts a copy of the results by name, creation date, and current streak', () => {
    const appStore = createStore()
    appStore.dispatch(setHabitSort('name'))
    expect(getVisibleIds(appStore)).toEqual(['running', 'reading', 'gym'])

    appStore.dispatch(setHabitSort('createdAt'))
    expect(getVisibleIds(appStore)).toEqual(['reading', 'running', 'gym'])

    appStore.dispatch(setHabitSort('streak'))
    expect(getVisibleIds(appStore)).toEqual(['running', 'reading', 'gym'])
    expect(appStore.getState().habits).toEqual(habits)
  })

  it('reflects newly added and deleted habits without stale results', () => {
    const appStore = createStore()
    const addedHabit: Habit = {
      ...habits[0],
      id: 'jumping',
      name: 'Pular corda',
      createdAt: '2025-01-04T00:00:00.000Z'
    }

    appStore.dispatch(addHabit(addedHabit))
    expect(getVisibleIds(appStore)).toContain('jumping')

    appStore.dispatch(deleteHabit('jumping'))
    expect(getVisibleIds(appStore)).not.toContain('jumping')
  })

  it('shows active scheduled habits on a past date before createdAt', () => {
    const appStore = createStore()
    const visible = selectVisibleHabits(
      appStore.getState(),
      '2024-12-30' as HabitCompletion['date'],
      true
    )

    expect(visible.map(({ id }) => id)).toContain('running')
    expect(visible.map(({ id }) => id)).not.toContain('archived')
  })
})
