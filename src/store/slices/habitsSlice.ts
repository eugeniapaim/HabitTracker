import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Habit } from '../../models/Habit'

const initialState: Habit[] = []

export type EditableHabit = Pick<
  Habit,
  'id' | 'name' | 'description' | 'color' | 'daysOfWeek'
>

const habitsSlice = createSlice({
  name: 'habits',
  initialState,
  reducers: {
    replaceHabits: (state, action: PayloadAction<Habit[]>) => action.payload,
    clearHabits: () => [],
    addHabit: (state, action: PayloadAction<Habit>) => {
      state.push(action.payload)
    },
    editHabit: (state, action: PayloadAction<EditableHabit>) => {
      const habit = state.find(({ id }) => id === action.payload.id)
      if (habit) {
        habit.name = action.payload.name
        habit.description = action.payload.description
        habit.color = action.payload.color
        habit.daysOfWeek = action.payload.daysOfWeek
      }
    },
    deleteHabit: (state, action: PayloadAction<string>) =>
      state.filter(({ id }) => id !== action.payload),
    archiveHabit: (state, action: PayloadAction<string>) => {
      const habit = state.find(({ id }) => id === action.payload)
      if (habit) habit.status = 'archived'
    },
    reactivateHabit: (state, action: PayloadAction<string>) => {
      const habit = state.find(({ id }) => id === action.payload)
      if (habit) habit.status = 'active'
    }
  }
})

export const {
  replaceHabits,
  clearHabits,
  addHabit,
  editHabit,
  deleteHabit,
  archiveHabit,
  reactivateHabit
} = habitsSlice.actions

export default habitsSlice.reducer
