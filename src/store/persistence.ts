import { Habit } from '../models/Habit'
import { HabitCompletion } from '../models/HabitCompletion'
import { Weekday } from '../models/Weekday'
import { FiltersState, HabitFilter, HabitSort } from './slices/filtersSlice'

export const STORAGE_KEY = 'habit-tracker:redux-state:v1'

export interface PersistedState {
  habits: Habit[]
  completions: HabitCompletion[]
  filters: Partial<FiltersState>
  notifications: unknown[]
}

const weekdays: Weekday[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday'
]

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isHabit = (value: unknown): value is Habit => {
  if (!isRecord(value)) return false

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    (value.description === undefined ||
      typeof value.description === 'string') &&
    typeof value.color === 'string' &&
    Array.isArray(value.daysOfWeek) &&
    value.daysOfWeek.every((day) => weekdays.includes(day)) &&
    typeof value.createdAt === 'string' &&
    !Number.isNaN(Date.parse(value.createdAt)) &&
    (value.status === 'active' || value.status === 'archived')
  )
}

const isHabitCompletion = (value: unknown): value is HabitCompletion => {
  if (!isRecord(value) || typeof value.date !== 'string') return false

  const date = value.date
  const parsedDate = new Date(`${date}T00:00:00.000Z`)

  return (
    typeof value.id === 'string' &&
    typeof value.habitId === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date
  )
}

const parseFilters = (
  value: Record<string, unknown>
): Partial<FiltersState> => {
  const filters: Partial<FiltersState> = {}
  const habitFilters: HabitFilter[] = [
    'active',
    'completed-today',
    'pending-today',
    'archived'
  ]
  const habitSorts: HabitSort[] = ['name', 'createdAt', 'streak']

  if (typeof value.searchQuery === 'string') {
    filters.searchQuery = value.searchQuery
  }
  if (
    typeof value.habitFilter === 'string' &&
    habitFilters.includes(value.habitFilter as HabitFilter)
  ) {
    filters.habitFilter = value.habitFilter as HabitFilter
  }
  if (
    typeof value.habitSort === 'string' &&
    habitSorts.includes(value.habitSort as HabitSort)
  ) {
    filters.habitSort = value.habitSort as HabitSort
  }
  return filters
}

const parsePersistedState = (value: unknown): PersistedState => {
  if (
    !isRecord(value) ||
    !Array.isArray(value.habits) ||
    !value.habits.every(isHabit) ||
    !Array.isArray(value.completions) ||
    !value.completions.every(isHabitCompletion) ||
    !isRecord(value.filters) ||
    !Array.isArray(value.notifications)
  ) {
    throw new Error(
      'Os dados salvos do Habit Tracker possuem formato inválido.'
    )
  }

  return {
    habits: value.habits,
    completions: value.completions,
    filters: parseFilters(value.filters),
    notifications: value.notifications
  }
}

export const readPersistedState = (
  storage: Storage = window.localStorage
): PersistedState | undefined => {
  const serializedState = storage.getItem(STORAGE_KEY)
  if (serializedState === null) return undefined

  let state: unknown
  try {
    state = JSON.parse(serializedState)
  } catch {
    throw new Error('Os dados salvos do Habit Tracker não são um JSON válido.')
  }

  return parsePersistedState(state)
}

export const writePersistedState = (
  state: PersistedState,
  storage: Storage = window.localStorage
): void => {
  storage.setItem(STORAGE_KEY, JSON.stringify(state))
}
