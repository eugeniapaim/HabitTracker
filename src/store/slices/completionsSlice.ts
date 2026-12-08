import { createSlice } from '@reduxjs/toolkit'
import { HabitCompletion } from '../../models/HabitCompletion'

const initialState: HabitCompletion[] = []

const completionsSlice = createSlice({
  name: 'completions',
  initialState,
  reducers: {}
})

export default completionsSlice.reducer
