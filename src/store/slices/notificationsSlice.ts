import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { HabitNotification } from '../../models/Notification'
import { toggleHabitCompletion } from './completionsSlice'

export type NotificationsState = {
  items: HabitNotification[]
  readIds: string[]
}

const initialState: NotificationsState = {
  items: [],
  readIds: []
}

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    replaceNotifications: (state, action: PayloadAction<NotificationsState>) =>
      action.payload,
    clearNotifications: () => initialState,
    markNotificationRead: (state, action: PayloadAction<string>) => {
      if (!state.readIds.includes(action.payload)) {
        state.readIds.push(action.payload)
      }
      const item = state.items.find(({ id }) => id === action.payload)
      if (item) item.read = true
    },
    markNotificationsRead: (state, action: PayloadAction<string[]>) => {
      action.payload.forEach((id) => {
        if (!state.readIds.includes(id)) state.readIds.push(id)
      })
      state.items.forEach((item) => {
        if (action.payload.includes(item.id)) item.read = true
      })
    }
  },
  extraReducers: (builder) => {
    builder.addCase(toggleHabitCompletion, (state, action) => {
      if (!action.payload.completed) return
      const existing = state.items.find(
        ({ id }) => id === action.payload.eventId
      )
      if (existing || !action.payload.eventId) return

      state.items.push({
        id: action.payload.eventId,
        type: 'completion',
        habitId: action.payload.habitId,
        habitName: action.payload.habitName,
        date: action.payload.date,
        createdAt: new Date().toISOString(),
        read: false
      })
    })
  }
})

export const {
  replaceNotifications,
  clearNotifications,
  markNotificationRead,
  markNotificationsRead
} = notificationsSlice.actions
export default notificationsSlice.reducer
