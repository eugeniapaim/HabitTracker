import { Habit } from '../models/Habit'
import { CompletionDate, HabitCompletion } from '../models/HabitCompletion'
import { Weekday } from '../models/Weekday'

const weekdayNames: Weekday[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday'
]

export const getLocalDateKey = (date: Date = new Date()): CompletionDate =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-') as CompletionDate

export const parseDateKey = (dateKey: string) => {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export const addDays = (date: Date, amount: number) => {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

const isScheduledDay = (habit: Habit, date: Date) =>
  habit.daysOfWeek.includes(weekdayNames[date.getDay()])

export const getScheduledDates = (
  habit: Habit,
  referenceDate: Date = new Date()
): Date[] => {
  if (habit.daysOfWeek.length === 0) return []

  const start = parseDateKey(habit.createdAt.slice(0, 10))
  const end = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  )
  if (start > end) return []

  const scheduledDates: Date[] = []
  for (let date = start; date <= end; date = addDays(date, 1)) {
    if (isScheduledDay(habit, date)) scheduledDates.push(new Date(date))
  }
  return scheduledDates
}

export const calculateCurrentStreak = (
  habit: Habit,
  completions: HabitCompletion[],
  referenceDate: Date = new Date()
) => {
  const completedDates = new Set(
    completions
      .filter(({ habitId }) => habitId === habit.id)
      .map(({ date }) => date)
  )
  const todayKey = getLocalDateKey(referenceDate)
  const scheduledDates = getScheduledDates(habit, referenceDate)
  const preCreationCompletionDates = completions
    .filter(
      ({ habitId, date }) =>
        habitId === habit.id &&
        date < habit.createdAt.slice(0, 10) &&
        date <= getLocalDateKey(referenceDate) &&
        habit.daysOfWeek.includes(weekdayNames[parseDateKey(date).getDay()])
    )
    .map(({ date }) => parseDateKey(date))
  const scheduledKeys = new Set(
    scheduledDates.map((date) => getLocalDateKey(date))
  )
  preCreationCompletionDates.forEach((date) => {
    const dateKey = getLocalDateKey(date)
    if (!scheduledKeys.has(dateKey)) scheduledDates.push(date)
  })
  scheduledDates.sort((left, right) => left.getTime() - right.getTime())
  if (scheduledDates.length === 0) return 0

  let cursor = scheduledDates.length - 1
  const lastScheduled = scheduledDates[cursor]
  if (
    getLocalDateKey(lastScheduled) === todayKey &&
    !completedDates.has(todayKey)
  ) {
    cursor -= 1
  }

  let streak = 0
  for (; cursor >= 0; cursor -= 1) {
    const dateKey = getLocalDateKey(scheduledDates[cursor])
    if (!completedDates.has(dateKey)) break
    streak += 1
  }
  return streak
}

export const calculateBestStreak = (
  habit: Habit,
  completions: HabitCompletion[],
  referenceDate: Date = new Date()
) => {
  const completedDates = new Set(
    completions
      .filter(({ habitId }) => habitId === habit.id)
      .map(({ date }) => date)
  )

  let streak = 0
  let best = 0
  const scheduledDates = getScheduledDates(habit, referenceDate)
  const preCreationCompletionDates = completions
    .filter(
      ({ habitId, date }) =>
        habitId === habit.id &&
        date < habit.createdAt.slice(0, 10) &&
        date <= getLocalDateKey(referenceDate) &&
        habit.daysOfWeek.includes(weekdayNames[parseDateKey(date).getDay()])
    )
    .map(({ date }) => parseDateKey(date))
  const scheduledKeys = new Set(
    scheduledDates.map((date) => getLocalDateKey(date))
  )
  preCreationCompletionDates.forEach((date) => {
    const dateKey = getLocalDateKey(date)
    if (!scheduledKeys.has(dateKey)) scheduledDates.push(date)
  })
  scheduledDates.sort((left, right) => left.getTime() - right.getTime())
  scheduledDates.forEach((date) => {
    if (completedDates.has(getLocalDateKey(date))) {
      streak += 1
      best = Math.max(best, streak)
    } else {
      streak = 0
    }
  })
  return best
}
