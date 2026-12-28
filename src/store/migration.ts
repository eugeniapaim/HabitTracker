import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { supabase } from '../lib/supabase'
import { demoHabits } from './demoData'
import { PersistedState, readPersistedState, STORAGE_KEY } from './persistence'
import { loadSupabaseData } from './supabaseDataSlice'

export type MigrationMap = {
  habits: Record<string, string>
  completions: Record<string, string>
  notifications: Record<string, string>
  startedAt: string
}

type MigrationState = {
  open: boolean
  loading: boolean
  error: string | null
  message: string | null
  habitCount: number
  accountLabel: string
  completed: boolean
}

const initialState: MigrationState = {
  open: false,
  loading: false,
  error: null,
  message: null,
  habitCount: 0,
  accountLabel: '',
  completed: false
}

export const getMigrationMapKey = (userId: string) =>
  `${STORAGE_KEY}:migration:${userId}`

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  )

const newUuid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
        const random = Math.floor(Math.random() * 16)
        const value = character === 'x' ? random : (random & 0x3) | 0x8
        return value.toString(16)
      })

const getUuid = (
  map: Record<string, string>,
  oldId: string,
  preferExistingUuid = true
) => {
  if (preferExistingUuid && isUuid(oldId)) return oldId
  if (map[oldId]) return map[oldId]
  const uuid = newUuid()
  map[oldId] = uuid
  return uuid
}

const isUnmodifiedDemoHabit = (habit: PersistedState['habits'][number]) => {
  const demo = demoHabits.find(({ id }) => id === habit.id)
  if (!demo) return false
  return (
    demo.name === habit.name &&
    demo.description === habit.description &&
    demo.color === habit.color &&
    demo.status === habit.status &&
    demo.createdAt === habit.createdAt &&
    [...demo.daysOfWeek].sort().join(',') ===
      [...habit.daysOfWeek].sort().join(',')
  )
}

export const inspectLegacyMigration = createAsyncThunk(
  'migration/inspect',
  async (
    { userId, accountLabel }: { userId: string; accountLabel: string },
    { rejectWithValue }
  ) => {
    void userId
    const serialized = window.localStorage.getItem(STORAGE_KEY)
    if (!serialized) return { open: false, habitCount: 0, accountLabel: '' }

    try {
      const state = readPersistedState(window.localStorage)
      if (!state) return { open: false, habitCount: 0, accountLabel: '' }

      const eligibleHabits = state.habits.filter((habit) => {
        if (!isUnmodifiedDemoHabit(habit)) return true
        const completed = state.completions.some(
          ({ habitId }) => habitId === habit.id
        )
        const notified = state.notifications.items.some(
          ({ habitId }) => habitId === habit.id
        )
        return completed || notified
      })

      if (eligibleHabits.length === 0) {
        return { open: false, habitCount: 0, accountLabel: '' }
      }

      return {
        open: true,
        habitCount: eligibleHabits.length,
        accountLabel
      }
    } catch (error) {
      return rejectWithValue(
        error instanceof Error
          ? `Não foi possível validar os dados antigos: ${error.message}`
          : 'Não foi possível validar os dados antigos.'
      )
    }
  }
)

const timestampIsNewer = (
  existingTimestamp: unknown,
  migrationStartedAt: string
) => {
  if (typeof existingTimestamp !== 'string') return false
  return Date.parse(existingTimestamp) > Date.parse(migrationStartedAt)
}

export const migrateLegacyState = createAsyncThunk(
  'migration/migrate',
  async (
    { userId, accountLabel }: { userId: string; accountLabel: string },
    { dispatch, rejectWithValue }
  ) => {
    let state: PersistedState
    try {
      const parsed = readPersistedState(window.localStorage)
      if (!parsed) return null
      state = parsed
    } catch (error) {
      return rejectWithValue(
        error instanceof Error
          ? `Não foi possível validar os dados antigos: ${error.message}`
          : 'Não foi possível validar os dados antigos.'
      )
    }

    const mapKey = getMigrationMapKey(userId)
    let mapping: MigrationMap
    try {
      const savedMap = window.localStorage.getItem(mapKey)
      mapping = savedMap
        ? (JSON.parse(savedMap) as MigrationMap)
        : {
            habits: {},
            completions: {},
            notifications: {},
            startedAt: new Date().toISOString()
          }
      if (!mapping.startedAt) {
        mapping.startedAt = new Date().toISOString()
      }
    } catch {
      return rejectWithValue(
        'Não foi possível recuperar o mapeamento da migração.'
      )
    }

    window.localStorage.setItem(mapKey, JSON.stringify(mapping))

    const eligibleHabits = state.habits.filter((habit) => {
      if (!isUnmodifiedDemoHabit(habit)) return true
      const completed = state.completions.some(
        ({ habitId }) => habitId === habit.id
      )
      const notified = state.notifications.items.some(
        ({ habitId }) => habitId === habit.id
      )
      return completed || notified
    })

    try {
      for (const habit of eligibleHabits) {
        const habitId = getUuid(mapping.habits, habit.id)
        mapping.habits[habit.id] = habitId
        window.localStorage.setItem(mapKey, JSON.stringify(mapping))

        const { data: existingHabit } = await supabase
          .from('habits')
          .select('updated_at')
          .eq('id', habitId)
          .maybeSingle()

        if (timestampIsNewer(existingHabit?.updated_at, mapping.startedAt)) {
          continue
        }

        const { error: habitError } = await supabase.from('habits').upsert(
          {
            id: habitId,
            user_id: userId,
            name: habit.name,
            description: habit.description ?? null,
            color: habit.color,
            status: habit.status,
            created_at: habit.createdAt,
            updated_at: new Date().toISOString(),
            archived_at:
              habit.status === 'archived' ? new Date().toISOString() : null
          },
          { onConflict: 'id' }
        )
        if (habitError) throw habitError

        const weekdayRows = habit.daysOfWeek.map((weekday) => ({
          habit_id: habitId,
          weekday
        }))
        if (weekdayRows.length) {
          const { error: weekdayError } = await supabase
            .from('habit_weekdays')
            .upsert(weekdayRows, { onConflict: 'habit_id,weekday' })
          if (weekdayError) throw weekdayError
        }

        const oldWeekdays = await supabase
          .from('habit_weekdays')
          .select('weekday')
          .eq('habit_id', habitId)
        if (oldWeekdays.error) throw oldWeekdays.error
        const desired = new Set(habit.daysOfWeek)
        for (const row of oldWeekdays.data ?? []) {
          const weekday = row.weekday as string
          if (!desired.has(weekday as (typeof habit.daysOfWeek)[number])) {
            const { error: deleteError } = await supabase
              .from('habit_weekdays')
              .delete()
              .eq('habit_id', habitId)
              .eq('weekday', weekday)
            if (deleteError) throw deleteError
          }
        }
      }

      for (const completion of state.completions) {
        if (
          !eligibleHabits.some(({ id }) => id === completion.habitId) &&
          !mapping.habits[completion.habitId]
        ) {
          continue
        }
        const habitId =
          mapping.habits[completion.habitId] ??
          getUuid(mapping.habits, completion.habitId)
        mapping.habits[completion.habitId] = habitId
        const completionId = getUuid(mapping.completions, completion.id)
        mapping.completions[completion.id] = completionId
        window.localStorage.setItem(mapKey, JSON.stringify(mapping))

        const { data: existingCompletion } = await supabase
          .from('habit_completions')
          .select('id')
          .eq('habit_id', habitId)
          .eq('completion_date', completion.date)
          .maybeSingle()
        if (existingCompletion) continue

        const { error: completionError } = await supabase
          .from('habit_completions')
          .upsert(
            {
              id: completionId,
              habit_id: habitId,
              completion_date: completion.date,
              created_at: mapping.startedAt
            },
            { onConflict: 'habit_id,completion_date' }
          )
        if (completionError) throw completionError
      }

      for (const notification of state.notifications.items) {
        if (!mapping.habits[notification.habitId]) continue
        const notificationId = getUuid(mapping.notifications, notification.id)
        mapping.notifications[notification.id] = notificationId
        window.localStorage.setItem(mapKey, JSON.stringify(mapping))

        const { data: existingNotification } = await supabase
          .from('notifications')
          .select('created_at,read')
          .eq('id', notificationId)
          .maybeSingle()
        if (
          typeof existingNotification?.created_at === 'string' &&
          Date.parse(existingNotification.created_at) >
            Date.parse(notification.createdAt)
        ) {
          continue
        }

        const { error: notificationError } = await supabase
          .from('notifications')
          .upsert(
            {
              id: notificationId,
              user_id: userId,
              habit_id: mapping.habits[notification.habitId],
              habit_name: notification.habitName,
              type: 'completion',
              completion_date: notification.date,
              created_at: notification.createdAt,
              read:
                existingNotification?.read === true ? true : notification.read
            },
            { onConflict: 'id' }
          )
        if (notificationError) throw notificationError
      }

      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('updated_at')
        .eq('user_id', userId)
        .maybeSingle()
      if (!timestampIsNewer(existingProfile?.updated_at, mapping.startedAt)) {
        const { error: profileError } = await supabase.from('profiles').upsert(
          {
            user_id: userId,
            name: state.profile.name,
            updated_at: new Date().toISOString()
          },
          { onConflict: 'user_id' }
        )
        if (profileError) throw profileError
      }

      const { data: existingPreferences } = await supabase
        .from('preference_settings')
        .select('updated_at')
        .eq('user_id', userId)
        .maybeSingle()
      if (
        !timestampIsNewer(existingPreferences?.updated_at, mapping.startedAt)
      ) {
        const { error: preferencesError } = await supabase
          .from('preference_settings')
          .upsert(
            {
              user_id: userId,
              search_query: state.filters.searchQuery ?? '',
              habit_filter: state.filters.habitFilter ?? 'active',
              habit_sort: state.filters.habitSort ?? 'createdAt',
              updated_at: new Date().toISOString()
            },
            { onConflict: 'user_id' }
          )
        if (preferencesError) throw preferencesError
      }

      await dispatch(
        loadSupabaseData({ id: userId, name: accountLabel })
      ).unwrap()
      window.localStorage.removeItem(STORAGE_KEY)
      return null
    } catch (error) {
      window.localStorage.setItem(mapKey, JSON.stringify(mapping))
      return rejectWithValue(
        error instanceof Error
          ? `A migração falhou: ${error.message}`
          : 'A migração falhou. Os dados antigos foram mantidos.'
      )
    }
  }
)

const migrationSlice = createSlice({
  name: 'migration',
  initialState,
  reducers: {
    declineMigration: (state) => {
      state.open = false
      state.error = null
      state.message = 'Migração recusada. Os dados antigos foram mantidos.'
    },
    closeMigrationMessage: (state) => {
      state.message = null
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(inspectLegacyMigration.pending, (state) => {
        state.error = null
      })
      .addCase(inspectLegacyMigration.fulfilled, (state, action) => {
        state.open = action.payload.open
        state.habitCount = action.payload.habitCount
        state.accountLabel = action.payload.accountLabel
      })
      .addCase(inspectLegacyMigration.rejected, (state, action) => {
        state.open = false
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Não foi possível validar os dados antigos.'
      })
      .addCase(migrateLegacyState.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(migrateLegacyState.fulfilled, (state) => {
        state.loading = false
        state.open = false
        state.completed = true
        state.message = 'Dados antigos migrados com sucesso.'
      })
      .addCase(migrateLegacyState.rejected, (state, action) => {
        state.loading = false
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'A migração falhou. Os dados antigos foram mantidos.'
      })
  }
})

export const { declineMigration, closeMigrationMessage } =
  migrationSlice.actions
export default migrationSlice.reducer
