import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { HabitCompletion } from '../../models/HabitCompletion'
import { deleteHabit } from './habitsSlice'

const initialState: HabitCompletion[] = []

const completionsSlice = createSlice({
  name: 'completions',
  initialState,
  reducers: {
    replaceCompletions: (state, action: PayloadAction<HabitCompletion[]>) =>
      action.payload,
    clearCompletions: () => [],
    toggleHabitCompletion: (
      state,
      action: PayloadAction<{
        habitId: string
        habitName: string
        date: HabitCompletion['date']
        eventId?: string
        completed: boolean
      }>
    ) => {
      const existing = state.find(
        ({ habitId, date }) =>
          habitId === action.payload.habitId && date === action.payload.date
      )
      if (existing) {
        return state.filter(({ id }) => id !== existing.id)
      }
      state.push({
        id: `${action.payload.habitId}-${action.payload.date}-${Date.now()}`,
        habitId: action.payload.habitId,
        date: action.payload.date
      })
    }
  },
  extraReducers: (builder) => {
    builder.addCase(deleteHabit, (state, action) =>
      state.filter(({ habitId }) => habitId !== action.payload)
    )
  }
})

export const { replaceCompletions, clearCompletions, toggleHabitCompletion } =
  completionsSlice.actions
export default completionsSlice.reducer
