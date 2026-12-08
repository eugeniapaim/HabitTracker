import { Weekday } from './Weekday'

export type HabitStatus = 'active' | 'archived'

export interface Habit {
  id: string
  name: string
  description?: string
  color: string
  daysOfWeek: Weekday[]
  createdAt: string
  status: HabitStatus
}
