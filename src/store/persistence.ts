import { Habit } from '../models/Habit'
import { HabitCompletion } from '../models/HabitCompletion'
import { Weekday } from '../models/Weekday'
import { FiltersState, HabitFilter, HabitSort } from './slices/filtersSlice'
import { NotificationsState } from './slices/notificationsSlice'
import { ProfileState } from './slices/profileSlice'
import { HabitNotification } from '../models/Notification'

export const STORAGE_KEY = 'habit-tracker:redux-state:v1'

export interface PersistedState {
  habits: Habit[]
  completions: HabitCompletion[]
  filters: Partial<FiltersState>
  notifications: NotificationsState
  profile: ProfileState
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
    'all',
    'active',
    'completed-today',
    'pending-today',
    'archived'
  ]
  const habitSorts: HabitSort[] = ['name', 'createdAt', 'streak']
  const weekdays = [
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday'
  ]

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
  if (
    value.weekdayFilter === 'all' ||
    (typeof value.weekdayFilter === 'string' &&
      weekdays.includes(value.weekdayFilter))
  ) {
    filters.weekdayFilter = value.weekdayFilter as FiltersState['weekdayFilter']
  }
  return filters
}

const isNotification = (value: unknown): value is HabitNotification => {
  if (!isRecord(value)) return false
  const date = value.date
  return (
    typeof value.id === 'string' &&
    value.type === 'completion' &&
    typeof value.habitId === 'string' &&
    typeof value.habitName === 'string' &&
    typeof date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    typeof value.createdAt === 'string' &&
    typeof value.read === 'boolean'
  )
}

const parseNotifications = (value: unknown): NotificationsState => {
  if (Array.isArray(value)) {
    return {
      items: value.filter(isNotification),
      readIds: []
    }
  }

  if (
    !isRecord(value) ||
    !Array.isArray(value.items) ||
    !Array.isArray(value.readIds)
  ) {
    throw new Error(
      'Os dados salvos do Habit Tracker possuem formato inválido.'
    )
  }
  return {
    items: value.items
      .filter(isNotification)
      .filter(
        (item, index, items) =>
          items.findIndex(({ id }) => id === item.id) === index
      ),
    readIds: [
      ...new Set(
        value.readIds.filter((id): id is string => typeof id === 'string')
      )
    ]
  }
}

const parseProfile = (value: unknown): ProfileState => {
  if (isRecord(value) && typeof value.name === 'string' && value.name.trim()) {
    return { name: value.name.trim() }
  }
  return { name: 'Rafael' }
}

const parsePersistedState = (value: unknown): PersistedState => {
  if (
    !isRecord(value) ||
    !Array.isArray(value.habits) ||
    !value.habits.every(isHabit) ||
    !Array.isArray(value.completions) ||
    !value.completions.every(isHabitCompletion) ||
    !isRecord(value.filters) ||
    (value.notifications !== undefined &&
      !Array.isArray(value.notifications) &&
      !isRecord(value.notifications))
  ) {
    throw new Error(
      'Os dados salvos do Habit Tracker possuem formato inválido.'
    )
  }

  const habits = value.habits.filter(
    (habit, index, items) =>
      items.findIndex((candidate) => candidate.id === habit.id) === index
  )
  const completions = value.completions.filter(
    (completion, index, items) =>
      items.findIndex(
        (candidate) =>
          candidate.habitId === completion.habitId &&
          candidate.date === completion.date
      ) === index
  )

  return {
    habits,
    completions,
    filters: parseFilters(value.filters),
    notifications: parseNotifications(value.notifications),
    profile: parseProfile(value.profile)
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
