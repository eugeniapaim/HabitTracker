import { createSlice } from '@reduxjs/toolkit'
import { Habit } from '../../models/Habit'

const initialState: Habit[] = []

const habitsSlice = createSlice({
  name: 'habits',
  initialState,
  reducers: {}
})

export default habitsSlice.reducer
