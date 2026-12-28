import { CompletionDate } from './HabitCompletion'

export type HabitNotification = {
  id: string
  type: 'completion'
  habitId: string
  habitName: string
  date: CompletionDate
  createdAt: string
  read: boolean
}
