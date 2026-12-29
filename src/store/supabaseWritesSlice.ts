import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { supabase } from '../lib/supabase'
import { Habit } from '../models/Habit'
import { CompletionDate } from '../models/HabitCompletion'
import { HabitFilter, HabitSort } from './slices/filtersSlice'
import {
  archiveHabit,
  deleteHabit,
  editHabit,
  reactivateHabit,
  addHabit
} from './slices/habitsSlice'
import { replaceHabits } from './slices/habitsSlice'
import {
  markNotificationRead,
  markNotificationsRead,
  replaceNotifications
} from './slices/notificationsSlice'
import { setUserName } from './slices/profileSlice'
import {
  replaceCompletions,
  toggleHabitCompletion
} from './slices/completionsSlice'

type WritesState = {
  error: string | null
  pendingKeys: string[]
}

const initialState: WritesState = {
  error: null,
  pendingKeys: []
}

const inFlight = new Set<string>()

const getErrorMessage = (error: unknown) => {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = (error as { message?: unknown }).message
    if (typeof message === 'string') {
      return `Não foi possível salvar: ${message}`
    }
  }
  return 'Não foi possível salvar. Tente novamente.'
}

const throwSupabaseError = (error: unknown) => {
  throw new Error(getErrorMessage(error))
}

type StoreState = {
  auth: { user: { id: string } | null }
  habits: Habit[]
  completions: import('../models/HabitCompletion').HabitCompletion[]
  notifications: {
    items: import('../models/Notification').HabitNotification[]
    readIds: string[]
  }
}

const getUserId = (state: unknown): string => {
  const storeState = state as StoreState
  return storeState.auth.user?.id ?? ''
}

const now = () => new Date().toISOString()

const newUuid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
        const random = Math.floor(Math.random() * 16)
        const value = character === 'x' ? random : (random & 0x3) | 0x8
        return value.toString(16)
      })

const startKey = (key: string): boolean => {
  if (inFlight.has(key)) {
    return true
  }
  inFlight.add(key)
  return false
}

export const createHabitSupabase = createAsyncThunk(
  'writes/createHabit',
  async (habit: Habit, { getState, dispatch, rejectWithValue }) => {
    if (startKey(`create-${habit.id}`)) {
      return rejectWithValue('Esta operação já está sendo salva.')
    }
    const userId = getUserId(getState())
    dispatch(addHabit(habit))
    try {
      const timestamp = now()
      const { error } = await supabase
        .from('habits')
        .insert({
          id: habit.id,
          user_id: userId,
          name: habit.name,
          description: habit.description ?? null,
          color: habit.color,
          status: 'active',
          created_at: habit.createdAt,
          updated_at: timestamp,
          archived_at: null
        })
        .select()
        .single()
      if (error) throwSupabaseError(error)

      if (habit.daysOfWeek.length) {
        const { error: weekdaysError } = await supabase
          .from('habit_weekdays')
          .insert(
            habit.daysOfWeek.map((weekday) => ({
              habit_id: habit.id,
              weekday
            }))
          )
        if (weekdaysError) {
          await supabase.from('habits').delete().eq('id', habit.id)
          throwSupabaseError(weekdaysError)
        }
      }
      return habit
    } catch (error) {
      dispatch(deleteHabit(habit.id))
      return rejectWithValue(getErrorMessage(error))
    } finally {
      inFlight.delete(`create-${habit.id}`)
    }
  }
)

export const editHabitSupabase = createAsyncThunk(
  'writes/editHabit',
  async (
    habit: Pick<Habit, 'id' | 'name' | 'description' | 'color' | 'daysOfWeek'>,
    { getState, dispatch, rejectWithValue }
  ) => {
    const key = `edit-${habit.id}`
    if (inFlight.has(key)) {
      return rejectWithValue('Esta operação já está sendo salva.')
    }
    inFlight.add(key)
    const stateBeforeEdit = getState() as StoreState
    const originalHabit = stateBeforeEdit.habits.find(
      (item) => item.id === habit.id
    )
    dispatch(editHabit(habit))
    try {
      const { error } = await supabase
        .from('habits')
        .update({
          name: habit.name,
          description: habit.description ?? null,
          color: habit.color,
          updated_at: now()
        })
        .eq('id', habit.id)
      if (error) throwSupabaseError(error)

      const state = getState() as StoreState
      const currentHabit = state.habits.find(
        (item: Habit) => item.id === habit.id
      ) as Habit | undefined
      const removedDays = (currentHabit?.daysOfWeek ?? []).filter(
        (day) => !habit.daysOfWeek.includes(day)
      )
      const newDays = habit.daysOfWeek.filter(
        (day) => !(currentHabit?.daysOfWeek ?? []).includes(day)
      )

      if (newDays.length) {
        const { error: insertError } = await supabase
          .from('habit_weekdays')
          .insert(
            newDays.map((weekday) => ({
              habit_id: habit.id,
              weekday
            }))
          )
        if (insertError) {
          await supabase
            .from('habits')
            .update({
              name: currentHabit?.name,
              description: currentHabit?.description ?? null,
              color: currentHabit?.color,
              updated_at: currentHabit?.createdAt ?? now()
            })
            .eq('id', habit.id)
          throwSupabaseError(insertError)
        }
      }

      if (removedDays.length) {
        for (const weekday of removedDays) {
          const { error: deleteError } = await supabase
            .from('habit_weekdays')
            .delete()
            .eq('habit_id', habit.id)
            .eq('weekday', weekday)
          if (deleteError) throwSupabaseError(deleteError)
        }
      }

      return habit
    } catch (error) {
      if (originalHabit) dispatch(editHabit(originalHabit))
      return rejectWithValue(getErrorMessage(error))
    } finally {
      inFlight.delete(key)
    }
  }
)

export const deleteHabitSupabase = createAsyncThunk(
  'writes/deleteHabit',
  async (habitId: string, { getState, dispatch, rejectWithValue }) => {
    const key = `delete-${habitId}`
    if (inFlight.has(key)) return rejectWithValue('Operação já em andamento.')
    inFlight.add(key)
    const stateBeforeDelete = getState() as StoreState
    const originalHabit = stateBeforeDelete.habits.find(
      (habit) => habit.id === habitId
    )
    dispatch(deleteHabit(habitId))
    try {
      const { error: notificationError } = await supabase
        .from('notifications')
        .delete()
        .eq('habit_id', habitId)
      if (notificationError) throwSupabaseError(notificationError)
      const { error } = await supabase.from('habits').delete().eq('id', habitId)
      if (error) throwSupabaseError(error)
      return habitId
    } catch (error) {
      if (originalHabit) {
        dispatch(replaceHabits([...stateBeforeDelete.habits]))
        dispatch(replaceCompletions(stateBeforeDelete.completions))
      }
      return rejectWithValue(getErrorMessage(error))
    } finally {
      inFlight.delete(key)
    }
  }
)

export const setHabitArchivedSupabase = createAsyncThunk(
  'writes/setArchived',
  async (
    { habitId, archived }: { habitId: string; archived: boolean },
    { dispatch, rejectWithValue }
  ) => {
    const key = `${archived ? 'archive' : 'reactivate'}-${habitId}`
    if (inFlight.has(key)) return rejectWithValue('Operação já em andamento.')
    inFlight.add(key)
    dispatch(archived ? archiveHabit(habitId) : reactivateHabit(habitId))
    try {
      const { error } = await supabase
        .from('habits')
        .update({
          status: archived ? 'archived' : 'active',
          archived_at: archived ? now() : null,
          updated_at: now()
        })
        .eq('id', habitId)
      if (error) throwSupabaseError(error)
      return habitId
    } catch (error) {
      dispatch(archived ? reactivateHabit(habitId) : archiveHabit(habitId))
      return rejectWithValue(getErrorMessage(error))
    } finally {
      inFlight.delete(key)
    }
  }
)

export const toggleCompletionSupabase = createAsyncThunk(
  'writes/toggleCompletion',
  async (
    payload: {
      habitId: string
      habitName: string
      date: CompletionDate
      completed: boolean
    },
    { getState, dispatch, rejectWithValue }
  ) => {
    const key = `completion-${payload.habitId}-${payload.date}`
    if (inFlight.has(key)) return rejectWithValue('Operação já em andamento.')
    inFlight.add(key)
    const notificationId = payload.completed ? newUuid() : undefined
    dispatch(
      toggleHabitCompletion({
        ...payload,
        eventId: notificationId
      })
    )
    try {
      const userId = getUserId(getState())
      if (payload.completed) {
        const completionId = newUuid()
        const timestamp = now()
        const { error: completionError } = await supabase
          .from('habit_completions')
          .upsert(
            {
              id: completionId,
              habit_id: payload.habitId,
              completion_date: payload.date,
              created_at: timestamp
            },
            { onConflict: 'habit_id,completion_date' }
          )
        if (completionError) throwSupabaseError(completionError)

        const { error: notificationError } = await supabase
          .from('notifications')
          .upsert(
            {
              id: notificationId ?? newUuid(),
              user_id: userId,
              habit_id: payload.habitId,
              habit_name: payload.habitName,
              type: 'completion',
              completion_date: payload.date,
              created_at: timestamp,
              read: false
            },
            { onConflict: 'id' }
          )
        if (notificationError) throwSupabaseError(notificationError)

        // Completion is updated locally before the API call and rolled back on error.
      } else {
        const { error: notificationError } = await supabase
          .from('notifications')
          .delete()
          .eq('habit_id', payload.habitId)
          .eq('completion_date', payload.date)
        if (notificationError) throwSupabaseError(notificationError)
        const { error: completionError } = await supabase
          .from('habit_completions')
          .delete()
          .eq('habit_id', payload.habitId)
          .eq('completion_date', payload.date)
        if (completionError) {
          await supabase.from('notifications').insert({
            user_id: userId,
            habit_id: payload.habitId,
            habit_name: payload.habitName,
            type: 'completion',
            completion_date: payload.date,
            created_at: now(),
            read: false
          })
          throwSupabaseError(completionError)
        }
      }
      return payload
    } catch (error) {
      dispatch(
        toggleHabitCompletion({
          ...payload,
          completed: !payload.completed
        })
      )
      return rejectWithValue(getErrorMessage(error))
    } finally {
      inFlight.delete(key)
    }
  }
)

export const saveProfileSupabase = createAsyncThunk(
  'writes/saveProfile',
  async (name: string, { getState, dispatch, rejectWithValue }) => {
    const userId = getUserId(getState())
    const key = `profile-${userId}`
    if (inFlight.has(key)) return rejectWithValue('Operação já em andamento.')
    inFlight.add(key)
    const stateBeforeSave = getState() as StoreState & {
      profile: { name: string }
    }
    dispatch(setUserName(name))
    try {
      const timestamp = now()
      const { error } = await supabase
        .from('profiles')
        .update({ name: name.trim(), updated_at: timestamp })
        .eq('user_id', userId)
      if (error) throwSupabaseError(error)
      return name
    } catch (error) {
      dispatch(setUserName(stateBeforeSave.profile.name))
      return rejectWithValue(getErrorMessage(error))
    } finally {
      inFlight.delete(key)
    }
  }
)

export const savePreferencesSupabase = createAsyncThunk(
  'writes/savePreferences',
  async (
    {
      searchQuery,
      habitFilter,
      habitSort
    }: {
      searchQuery: string
      habitFilter: HabitFilter
      habitSort: HabitSort
    },
    { getState, rejectWithValue }
  ) => {
    const userId = getUserId(getState())
    const key = `preferences-${userId}`
    if (inFlight.has(key)) return rejectWithValue('Operação já em andamento.')
    inFlight.add(key)
    try {
      const persistableHabitFilter =
        habitFilter === 'all' ? 'active' : habitFilter
      const { error } = await supabase.from('preference_settings').upsert(
        {
          user_id: userId,
          search_query: searchQuery,
          habit_filter: persistableHabitFilter,
          habit_sort: habitSort,
          updated_at: now()
        },
        { onConflict: 'user_id' }
      )
      if (error) throwSupabaseError(error)
      return null
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    } finally {
      inFlight.delete(key)
    }
  }
)

export const markNotificationReadSupabase = createAsyncThunk(
  'writes/markNotificationRead',
  async (notificationId: string, { getState, dispatch, rejectWithValue }) => {
    if (notificationId.startsWith('pending-')) {
      dispatch(markNotificationRead(notificationId))
      return notificationId
    }
    const key = `notification-read-${notificationId}`
    if (inFlight.has(key)) return rejectWithValue('Operação já em andamento.')
    inFlight.add(key)
    const stateBeforeRead = getState() as StoreState
    dispatch(markNotificationRead(notificationId))
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId)
      if (error) throwSupabaseError(error)
      return notificationId
    } catch (error) {
      dispatch(replaceNotifications(stateBeforeRead.notifications))
      return rejectWithValue(getErrorMessage(error))
    } finally {
      inFlight.delete(key)
    }
  }
)

export const markNotificationsReadSupabase = createAsyncThunk(
  'writes/markNotificationsRead',
  async (
    notificationIds: string[],
    { getState, dispatch, rejectWithValue }
  ) => {
    const stateBeforeRead = getState() as StoreState
    dispatch(markNotificationsRead(notificationIds))
    const ids = notificationIds.filter((id) => !id.startsWith('pending-'))
    if (ids.length) {
      const key = `notifications-read-${ids.join(',')}`
      if (inFlight.has(key)) return rejectWithValue('Operação já em andamento.')
      inFlight.add(key)
      try {
        const { error } = await supabase
          .from('notifications')
          .update({ read: true })
          .in('id', ids)
        if (error) throwSupabaseError(error)
        inFlight.delete(key)
      } catch (error) {
        inFlight.delete(`notifications-read-${ids.join(',')}`)
        dispatch(replaceNotifications(stateBeforeRead.notifications))
        return rejectWithValue(getErrorMessage(error))
      }
    }
    return notificationIds
  }
)

const writesSlice = createSlice({
  name: 'writes',
  initialState,
  reducers: {
    clearWriteError: (state) => {
      state.error = null
    }
  },
  extraReducers: (builder) => {
    const actions = [
      createHabitSupabase,
      editHabitSupabase,
      deleteHabitSupabase,
      setHabitArchivedSupabase,
      toggleCompletionSupabase,
      saveProfileSupabase,
      savePreferencesSupabase,
      markNotificationReadSupabase,
      markNotificationsReadSupabase
    ]
    actions.forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state, action) => {
          state.error = null
          state.pendingKeys.push(action.meta.requestId)
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.pendingKeys = state.pendingKeys.filter(
            (id) => id !== action.meta.requestId
          )
        })
        .addCase(thunk.rejected, (state, action) => {
          state.pendingKeys = state.pendingKeys.filter(
            (id) => id !== action.meta.requestId
          )
          state.error =
            typeof action.payload === 'string'
              ? action.payload
              : 'Não foi possível salvar.'
        })
    })
  }
})

export const { clearWriteError } = writesSlice.actions
export default writesSlice.reducer
