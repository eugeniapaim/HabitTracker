import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { supabase } from '../lib/supabase'
import { Habit } from '../models/Habit'
import { HabitCompletion } from '../models/HabitCompletion'
import { HabitNotification } from '../models/Notification'
import { Weekday } from '../models/Weekday'
import { replaceCompletions } from './slices/completionsSlice'
import { replaceFilters, HabitFilter, HabitSort } from './slices/filtersSlice'
import { replaceHabits } from './slices/habitsSlice'
import { replaceNotifications } from './slices/notificationsSlice'
import { replaceProfile } from './slices/profileSlice'

type SupabaseDataState = {
  loading: boolean
  error: string | null
}

const initialState: SupabaseDataState = {
  loading: false,
  error: null
}

export type LoadedUser = {
  id: string
  name: string
}

const PAGE_SIZE = 1000

type SupabaseRow = Record<string, unknown>

type SupabaseQueryBuilder = {
  eq: (column: string, value: unknown) => SupabaseQueryBuilder
  in: (column: string, values: unknown[]) => SupabaseQueryBuilder
  order: (
    column: string,
    options: { ascending: boolean }
  ) => SupabaseQueryBuilder
  range: (
    from: number,
    to: number
  ) => Promise<{
    data: SupabaseRow[] | null
    error: { message: string } | null
  }>
}

const getErrorMessage = (message: string) =>
  message
    ? `Não foi possível carregar seus dados: ${message}`
    : 'Não foi possível carregar seus dados.'

const textValue = (row: SupabaseRow, column: string): string => {
  const value = row[column]
  return typeof value === 'string' ? value : ''
}

const fetchPaginated = async (
  table: string,
  select: string,
  applyFilters?: (query: SupabaseQueryBuilder) => SupabaseQueryBuilder
) => {
  const rows: SupabaseRow[] = []
  let from = 0
  let hasMore = true

  while (hasMore) {
    let query = supabase
      .from(table)
      .select(select) as unknown as SupabaseQueryBuilder
    if (applyFilters) query = applyFilters(query)
    const { data, error } = await query.range(from, from + PAGE_SIZE - 1)
    if (error) throw error
    if (!data || data.length === 0) {
      hasMore = false
      break
    }
    rows.push(...data)
    if (data.length < PAGE_SIZE) hasMore = false
    from += PAGE_SIZE
  }

  return rows
}

export const clearSupabaseData = createAsyncThunk(
  'supabaseData/clear',
  async (_, { dispatch }) => {
    dispatch(replaceHabits([]))
    dispatch(replaceCompletions([]))
    dispatch(replaceNotifications({ items: [], readIds: [] }))
    dispatch(
      replaceFilters({
        searchQuery: '',
        habitFilter: 'active',
        habitSort: 'createdAt'
      })
    )
    dispatch(replaceProfile({ name: 'Rafael' }))
  }
)

export const loadSupabaseData = createAsyncThunk(
  'supabaseData/load',
  async (user: LoadedUser, { rejectWithValue, dispatch }) => {
    try {
      const habitRows = await fetchPaginated('habits', '*', (query) =>
        query.eq('user_id', user.id).order('created_at', { ascending: true })
      )

      const habitIds = habitRows.map((habit) => textValue(habit, 'id'))
      const [weekdayRows, completionRows, notificationRows] = await Promise.all(
        [
          fetchPaginated('habit_weekdays', '*'),
          habitIds.length
            ? fetchPaginated('habit_completions', '*', (query) =>
                query
                  .in('habit_id', habitIds)
                  .order('completion_date', { ascending: true })
              )
            : Promise.resolve([]),
          fetchPaginated('notifications', '*', (query) =>
            query
              .eq('user_id', user.id)
              .order('created_at', { ascending: false })
          )
        ]
      )

      const weekdaysByHabit = new Map<string, Weekday[]>()
      weekdayRows.forEach((row) => {
        const habitId = textValue(row, 'habit_id')
        const weekdays = weekdaysByHabit.get(habitId) ?? []
        weekdays.push(textValue(row, 'weekday') as Weekday)
        weekdaysByHabit.set(habitId, weekdays)
      })

      const habits: Habit[] = habitRows.map((row) => ({
        id: textValue(row, 'id'),
        name: textValue(row, 'name'),
        description:
          typeof row.description === 'string' ? row.description : undefined,
        color: textValue(row, 'color'),
        daysOfWeek: weekdaysByHabit.get(textValue(row, 'id')) ?? [],
        createdAt: textValue(row, 'created_at'),
        status: textValue(row, 'status') === 'archived' ? 'archived' : 'active'
      }))

      const completions: HabitCompletion[] = completionRows.map((row) => ({
        id: textValue(row, 'id'),
        habitId: textValue(row, 'habit_id'),
        date: textValue(row, 'completion_date') as HabitCompletion['date']
      }))

      const notifications: HabitNotification[] = notificationRows.map(
        (row) => ({
          id: textValue(row, 'id'),
          type: 'completion',
          habitId: textValue(row, 'habit_id'),
          habitName: textValue(row, 'habit_name'),
          date: textValue(row, 'completion_date') as HabitNotification['date'],
          createdAt: textValue(row, 'created_at'),
          read: row.read === true
        })
      )

      const [
        { data: profileRow, error: profileError },
        { data: prefsRow, error: prefsError }
      ] = await Promise.all([
        supabase
          .from('profiles')
          .select('name')
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase
          .from('preference_settings')
          .select('search_query,habit_filter,habit_sort')
          .eq('user_id', user.id)
          .maybeSingle()
      ])

      if (profileError) throw profileError
      if (prefsError) throw prefsError

      const habitFilters: HabitFilter[] = [
        'all',
        'active',
        'completed-today',
        'pending-today',
        'archived'
      ]
      const habitSorts: HabitSort[] = ['name', 'createdAt', 'streak']
      const preferenceFilter = prefsRow?.habit_filter as HabitFilter
      const preferenceSort = prefsRow?.habit_sort as HabitSort

      dispatch(replaceHabits(habits))
      dispatch(replaceCompletions(completions))
      dispatch(
        replaceNotifications({
          items: notifications,
          readIds: notifications.filter(({ read }) => read).map(({ id }) => id)
        })
      )
      dispatch(replaceProfile({ name: profileRow?.name ?? user.name }))
      dispatch(
        replaceFilters({
          searchQuery: prefsRow?.search_query ?? '',
          habitFilter: habitFilters.includes(preferenceFilter)
            ? preferenceFilter
            : 'active',
          habitSort: habitSorts.includes(preferenceSort)
            ? preferenceSort
            : 'createdAt',
          weekdayFilter: 'all'
        })
      )
      return null
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : typeof error === 'object' &&
            error !== null &&
            'message' in error &&
            typeof error.message === 'string'
          ? error.message
          : 'Erro desconhecido'
      return rejectWithValue(getErrorMessage(message))
    }
  }
)

const supabaseDataSlice = createSlice({
  name: 'supabaseData',
  initialState,
  reducers: {
    clearSupabaseDataError: (state) => {
      state.error = null
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadSupabaseData.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loadSupabaseData.fulfilled, (state) => {
        state.loading = false
        state.error = null
      })
      .addCase(loadSupabaseData.rejected, (state, action) => {
        state.loading = false
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Não foi possível carregar seus dados.'
      })
      .addCase(clearSupabaseData.pending, (state) => {
        state.loading = false
        state.error = null
      })
  }
})

export const { clearSupabaseDataError } = supabaseDataSlice.actions
export default supabaseDataSlice.reducer
