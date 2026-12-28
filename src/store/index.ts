import { configureStore } from '@reduxjs/toolkit'
import completionsReducer from './slices/completionsSlice'
import filtersReducer from './slices/filtersSlice'
import habitsReducer from './slices/habitsSlice'
import notificationsReducer from './slices/notificationsSlice'
import profileReducer from './slices/profileSlice'
import authReducer, { initialAuthState } from './slices/authSlice'
import supabaseDataReducer from './supabaseDataSlice'
import supabaseWritesReducer from './supabaseWritesSlice'
import migrationReducer from './migration'
import { demoHabits } from './demoData'
import {
  PersistedState,
  readPersistedState,
  writePersistedState
} from './persistence'

const reducer = {
  auth: authReducer,
  supabaseData: supabaseDataReducer,
  writes: supabaseWritesReducer,
  migration: migrationReducer,
  habits: habitsReducer,
  completions: completionsReducer,
  filters: filtersReducer,
  notifications: notificationsReducer,
  profile: profileReducer
}

const initialState: PersistedState = {
  habits: demoHabits,
  completions: [],
  filters: {
    searchQuery: '',
    habitFilter: 'active',
    habitSort: 'createdAt'
  },
  notifications: { items: [], readIds: [] },
  profile: { name: 'Rafael' }
}

export const createAppStore = (storage?: Storage) => {
  const persistedState = storage ? readPersistedState(storage) : undefined
  const appStore = configureStore({
    reducer,
    preloadedState: {
      ...(persistedState ?? initialState),
      auth: initialAuthState
    }
  })

  if (storage) {
    appStore.subscribe(() => {
      writePersistedState(appStore.getState(), storage)
    })
    if (persistedState === undefined) {
      writePersistedState(appStore.getState(), storage)
    }
  }

  return appStore
}

export const store = createAppStore()

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
