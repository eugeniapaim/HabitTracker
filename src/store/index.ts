import { configureStore } from '@reduxjs/toolkit'
import completionsReducer from './slices/completionsSlice'
import filtersReducer from './slices/filtersSlice'
import habitsReducer from './slices/habitsSlice'
import notificationsReducer from './slices/notificationsSlice'
import { demoHabits } from './demoData'
import {
  PersistedState,
  readPersistedState,
  writePersistedState
} from './persistence'

const reducer = {
  habits: habitsReducer,
  completions: completionsReducer,
  filters: filtersReducer,
  notifications: notificationsReducer
}

const initialState: PersistedState = {
  habits: demoHabits,
  completions: [],
  filters: {
    searchQuery: '',
    habitFilter: 'active',
    habitSort: 'createdAt'
  },
  notifications: []
}

export const createAppStore = (storage: Storage = window.localStorage) => {
  const persistedState = readPersistedState(storage)
  const appStore = configureStore({
    reducer,
    preloadedState: persistedState ?? initialState
  })

  appStore.subscribe(() => {
    writePersistedState(appStore.getState(), storage)
  })

  if (persistedState === undefined) {
    writePersistedState(appStore.getState(), storage)
  }

  return appStore
}

export const store = createAppStore()

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
