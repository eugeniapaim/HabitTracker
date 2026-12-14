import { Habit } from '../models/Habit'
import { CompletionDate, HabitCompletion } from '../models/HabitCompletion'
import { Weekday } from '../models/Weekday'
import { addDays, getLocalDateKey, parseDateKey } from './streaks'

const weekdayNames: Weekday[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday'
]

export interface CompletionStats {
  completed: number
  opportunities: number
  percentage: number
}

export interface WeeklyStats {
  current: CompletionStats
  previous: CompletionStats
  average: number
}

const percentage = (completed: number, opportunities: number) =>
  opportunities === 0 ? 0 : Math.round((completed / opportunities) * 100)

export const getHabitsScheduledForDate = (
  habits: Habit[],
  date: Date,
  includeArchived = false
) =>
  habits.filter(
    (habit) =>
      (includeArchived || habit.status === 'active') &&
      habit.createdAt.slice(0, 10) <= getLocalDateKey(date) &&
      habit.daysOfWeek.includes(weekdayNames[date.getDay()])
  )

const makeStats = (
  completed: number,
  opportunities: number
): CompletionStats => ({
  completed,
  opportunities,
  percentage: percentage(completed, opportunities)
})

export const getDailyCompletionStats = (
  habits: Habit[],
  completions: HabitCompletion[],
  date: Date
): CompletionStats => {
  const dateKey = getLocalDateKey(date)
  const scheduledHabits = getHabitsScheduledForDate(habits, date)
  const completedHabitIds = new Set(
    completions
      .filter(({ date: completionDate }) => completionDate === dateKey)
      .map(({ habitId }) => habitId)
  )
  const completed = scheduledHabits.filter(({ id }) =>
    completedHabitIds.has(id)
  ).length

  return makeStats(completed, scheduledHabits.length)
}

const getWeekStats = (
  habits: Habit[],
  completions: HabitCompletion[],
  start: Date,
  end: Date
): CompletionStats => {
  let opportunities = 0
  let completed = 0

  for (let date = start; date <= end; date = addDays(date, 1)) {
    const dateKey = getLocalDateKey(date)
    const scheduledHabits = getHabitsScheduledForDate(habits, date)
    const completedHabitIds = new Set(
      completions
        .filter(({ date: completionDate }) => completionDate === dateKey)
        .map(({ habitId }) => habitId)
    )
    opportunities += scheduledHabits.length
    completed += scheduledHabits.filter(({ id }) =>
      completedHabitIds.has(id)
    ).length
  }

  return makeStats(completed, opportunities)
}

export const getWeekStart = (date: Date) =>
  addDays(
    new Date(date.getFullYear(), date.getMonth(), date.getDate()),
    -date.getDay()
  )

export const getWeeklyStats = (
  habits: Habit[],
  completions: HabitCompletion[],
  referenceDate: Date
): WeeklyStats => {
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  )
  const currentStart = getWeekStart(today)
  const previousStart = addDays(currentStart, -7)
  const previousEnd = addDays(currentStart, -1)
  const current = getWeekStats(habits, completions, currentStart, today)
  const previous = getWeekStats(habits, completions, previousStart, previousEnd)
  const activeHabits = habits.filter(
    ({ status, daysOfWeek }) => status === 'active' && daysOfWeek.length > 0
  )

  if (activeHabits.length === 0) {
    return { current, previous, average: 0 }
  }

  const firstCreatedDate = activeHabits
    .map(({ createdAt }) => parseDateKey(createdAt.slice(0, 10)))
    .reduce((earliest, date) => (date < earliest ? date : earliest))
  let totalWeeklyPercentage = 0
  let weeksWithOpportunities = 0

  for (
    let weekStart = getWeekStart(firstCreatedDate);
    weekStart <= currentStart;
    weekStart = addDays(weekStart, 7)
  ) {
    const weekEnd = addDays(weekStart, 6)
    const end = weekEnd < today ? weekEnd : today
    const stats = getWeekStats(habits, completions, weekStart, end)
    if (stats.opportunities > 0) {
      totalWeeklyPercentage += stats.percentage
      weeksWithOpportunities += 1
    }
  }

  return {
    current,
    previous,
    average:
      weeksWithOpportunities === 0
        ? 0
        : Math.round(totalWeeklyPercentage / weeksWithOpportunities)
  }
}

export const getWeeklyCompletionCounts = (
  completions: HabitCompletion[],
  referenceDate: Date
) => {
  const start = getWeekStart(referenceDate)
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(start, index)
    const dateKey = getLocalDateKey(date)
    return {
      date,
      dateKey,
      count: completions.filter(
        ({ date: completionDate }) => completionDate === dateKey
      ).length
    }
  })
}

export const getMonthCalendarDays = (year: number, month: number) => {
  const firstDay = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const days = [
    ...Array.from({ length: firstDay.getDay() }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) =>
      getLocalDateKey(new Date(year, month, index + 1))
    )
  ]
  const rowCount = Math.max(5, Math.ceil(days.length / 7))
  return [
    ...days,
    ...Array.from({ length: rowCount * 7 - days.length }, () => null)
  ] as (CompletionDate | null)[]
}
