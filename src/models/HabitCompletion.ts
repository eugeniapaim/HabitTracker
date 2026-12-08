export type CompletionDate = `${number}-${number}-${number}`

export interface HabitCompletion {
  id: string
  habitId: string
  date: CompletionDate
}
