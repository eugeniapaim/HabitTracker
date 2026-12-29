import { Habit } from '../models/Habit'
import { CompletionDate, HabitCompletion } from '../models/HabitCompletion'
import { Weekday } from '../models/Weekday'
import { addDays, getLocalDateKey } from './streaks'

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
  let opportunities = scheduledHabits.length
  let preCreationCompleted = 0

  habits.forEach((habit) => {
    if (habit.status !== 'active') return
    if (habit.createdAt.slice(0, 10) <= dateKey) return
    if (!habit.daysOfWeek.includes(weekdayNames[date.getDay()])) return
    if (!completedHabitIds.has(habit.id)) return
    preCreationCompleted += 1
  })

  if (preCreationCompleted > 0) opportunities += preCreationCompleted

  return makeStats(completed + preCreationCompleted, opportunities)
}

export interface PeriodCompletionStats {
  completed: number
  opportunities: number
  percentage: number
  averagePerWeek: number
}

export const getPeriodCompletionStats = (
  habits: Habit[],
  completions: HabitCompletion[],
  start: Date,
  end: Date
): PeriodCompletionStats => {
  let completed = 0
  let opportunities = 0
  let daysWithOpportunities = 0
  let percentageTotal = 0

  for (let date = start; date <= end; date = addDays(date, 1)) {
    const stats = getDailyCompletionStats(habits, completions, date)
    completed += stats.completed
    opportunities += stats.opportunities
    if (stats.opportunities > 0) {
      percentageTotal += stats.percentage
      daysWithOpportunities += 1
    }
  }

  const dayCount = Math.max(
    Math.round((end.getTime() - start.getTime()) / 86400000) + 1,
    1
  )

  return {
    completed,
    opportunities,
    percentage:
      daysWithOpportunities === 0
        ? 0
        : Math.round(percentageTotal / daysWithOpportunities),
    averagePerWeek: Math.round((completed / dayCount) * 7 * 10) / 10
  }
}

export const getHabitCompletionStats = (
  habit: Habit,
  completions: HabitCompletion[],
  start: Date,
  end: Date
) => getPeriodCompletionStats([habit], completions, start, end)

const getWeekStats = (
  habits: Habit[],
  completions: HabitCompletion[],
  start: Date,
  end: Date
): CompletionStats => {
  let opportunities = 0
  let completed = 0

  for (let date = start; date <= end; date = addDays(date, 1)) {
    const dailyStats = getDailyCompletionStats(habits, completions, date)
    opportunities += dailyStats.opportunities
    completed += dailyStats.completed
  }

  return makeStats(completed, opportunities)
}

const getAverageDailyPercentage = (
  habits: Habit[],
  completions: HabitCompletion[],
  start: Date,
  end: Date
) => {
  let totalPercentage = 0
  let daysWithOpportunities = 0

  for (let date = start; date <= end; date = addDays(date, 1)) {
    const stats = getDailyCompletionStats(habits, completions, date)
    if (stats.opportunities > 0) {
      totalPercentage += stats.percentage
      daysWithOpportunities += 1
    }
  }

  return daysWithOpportunities === 0
    ? 0
    : Math.round(totalPercentage / daysWithOpportunities)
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

  return {
    current,
    previous,
    average: getAverageDailyPercentage(habits, completions, currentStart, today)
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
