import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Weekday } from '../../models/Weekday'

export type HabitFilter =
  | 'all'
  | 'active'
  | 'completed-today'
  | 'pending-today'
  | 'archived'

export type HabitSort = 'name' | 'createdAt' | 'streak'
export type WeekdayFilter = Weekday | 'all'

export interface FiltersState {
  searchQuery?: string
  habitFilter?: HabitFilter
  habitSort?: HabitSort
  weekdayFilter?: WeekdayFilter
}

const initialState: FiltersState = {
  searchQuery: '',
  habitFilter: 'active',
  habitSort: 'createdAt',
  weekdayFilter: 'all'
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
      habitSort: 'createdAt',
      weekdayFilter: 'all'
    }),
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload
    },
    setHabitFilter: (state, action: PayloadAction<HabitFilter>) => {
      state.habitFilter = action.payload
    },
    setHabitSort: (state, action: PayloadAction<HabitSort>) => {
      state.habitSort = action.payload
    },
    setWeekdayFilter: (state, action: PayloadAction<WeekdayFilter>) => {
      state.weekdayFilter = action.payload
    }
  }
})

export const {
  replaceFilters,
  clearFilters,
  setSearchQuery,
  setHabitFilter,
  setHabitSort,
  setWeekdayFilter
} = filtersSlice.actions

export default filtersSlice.reducer
