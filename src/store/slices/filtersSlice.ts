import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export type HabitFilter =
  | 'active'
  | 'completed-today'
  | 'pending-today'
  | 'archived'

export type HabitSort = 'name' | 'createdAt' | 'streak'

export interface FiltersState {
  searchQuery?: string
  habitFilter?: HabitFilter
  habitSort?: HabitSort
}

const initialState: FiltersState = {
  searchQuery: '',
  habitFilter: 'active',
  habitSort: 'createdAt'
}

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    replaceFilters: (state, action: PayloadAction<FiltersState>) =>
      action.payload,
    clearFilters: () => ({
      searchQuery: '',
      habitFilter: 'active',
      habitSort: 'createdAt'
    }),
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload
    },
    setHabitFilter: (state, action: PayloadAction<HabitFilter>) => {
      state.habitFilter = action.payload
    },
    setHabitSort: (state, action: PayloadAction<HabitSort>) => {
      state.habitSort = action.payload
    }
  }
})

export const {
  replaceFilters,
  clearFilters,
  setSearchQuery,
  setHabitFilter,
  setHabitSort
} = filtersSlice.actions

export default filtersSlice.reducer
