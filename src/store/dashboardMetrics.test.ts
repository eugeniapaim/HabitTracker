import { Habit } from '../models/Habit'
import { HabitCompletion } from '../models/HabitCompletion'
import {
  getDailyCompletionStats,
  getHabitCompletionStats,
  getMonthCalendarDays,
  getPeriodCompletionStats,
  getWeeklyCompletionCounts,
  getWeeklyStats
} from './dashboardMetrics'

const makeHabit = (
  id: string,
  daysOfWeek: Habit['daysOfWeek'],
  status: Habit['status'] = 'active',
  createdAt = '2025-01-01T00:00:00.000Z'
): Habit => ({
  id,
  name: id,
  color: '#111111',
  daysOfWeek,
  createdAt,
  status
})

const makeCompletion = (habitId: string, date: string): HabitCompletion => ({
  id: `${habitId}-${date}`,
  habitId,
  date: date as HabitCompletion['date']
})

describe('dashboard metrics', () => {
  it('aggregates equivalent periods and calculates per-habit completion', () => {
    const habit = makeHabit('daily', [
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
      'sunday'
    ])
    const completions = [
      makeCompletion('daily', '2025-01-06'),
      makeCompletion('daily', '2025-01-07')
    ]

    expect(
      getPeriodCompletionStats(
        [habit],
        completions,
        new Date(2025, 0, 6),
        new Date(2025, 0, 7)
      )
    ).toEqual({
      completed: 2,
      opportunities: 2,
      percentage: 100,
      averagePerWeek: 7
    })
    expect(
      getHabitCompletionStats(
        habit,
        completions,
        new Date(2025, 0, 6),
        new Date(2025, 0, 7)
      )
    ).toEqual({
      completed: 2,
      opportunities: 2,
      percentage: 100,
      averagePerWeek: 7
    })
  })

  it('builds a Sunday-first calendar for the requested month', () => {
    const days = getMonthCalendarDays(2025, 0)

    expect(days).toHaveLength(35)
    expect(days.slice(0, 3)).toEqual([null, null, null])
    expect(days[3]).toBe('2025-01-01')
    expect(days[33]).toBe('2025-01-31')
  })

  it('calculates today only from active habits scheduled for the date', () => {
    const habits = [
      makeHabit('daily', [
        'monday',
        'tuesday',
        'wednesday',
        'thursday',
        'friday',
        'saturday',
        'sunday'
      ]),
      makeHabit('not-today', ['tuesday']),
      makeHabit('archived', ['monday'], 'archived')
    ]

    expect(
      getDailyCompletionStats(
        habits,
        [makeCompletion('daily', '2025-01-06')],
        new Date(2025, 0, 6)
      )
    ).toEqual({ completed: 1, opportunities: 1, percentage: 100 })
    expect(getDailyCompletionStats([], [], new Date(2025, 0, 6))).toEqual({
      completed: 0,
      opportunities: 0,
      percentage: 0
    })
  })

  it('calculates daily mean and weekly rates from scheduled opportunities', () => {
    const daily = makeHabit('daily', [
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
      'sunday'
    ])
    const threeDays = makeHabit('three-days', ['monday', 'wednesday', 'friday'])
    const tuesday = makeHabit('tuesday', ['tuesday'])
    const completions = [
      makeCompletion('daily', '2025-01-01'),
      makeCompletion('three-days', '2025-01-01'),
      makeCompletion('daily', '2025-01-06'),
      makeCompletion('three-days', '2025-01-06'),
      makeCompletion('daily', '2025-01-07'),
      makeCompletion('three-days', '2025-01-07'),
      makeCompletion('daily', '2025-01-10')
    ]

    expect(
      getWeeklyStats(
        [daily, threeDays, tuesday],
        completions,
        new Date(2025, 0, 8)
      )
    ).toEqual({
      current: { completed: 3, opportunities: 7, percentage: 43 },
      previous: { completed: 2, opportunities: 6, percentage: 33 },
      average: 38
    })
  })

  it('returns seven real completion counts and handles empty data', () => {
    const frequency = getWeeklyCompletionCounts(
      [makeCompletion('daily', '2025-01-05')],
      new Date(2025, 0, 6)
    )

    expect(frequency).toHaveLength(7)
    expect(frequency[0]).toMatchObject({
      dateKey: '2025-01-05',
      count: 1
    })
    expect(frequency.slice(1).every(({ count }) => count === 0)).toBe(true)
    expect(getWeeklyStats([], [], new Date(2025, 0, 6))).toEqual({
      current: { completed: 0, opportunities: 0, percentage: 0 },
      previous: { completed: 0, opportunities: 0, percentage: 0 },
      average: 0
    })
  })

  it('counts marked pre-creation days only as opportunities', () => {
    const habit = makeHabit(
      'late-created',
      ['monday'],
      'active',
      '2025-01-06T12:00:00.000Z'
    )
    const date = new Date(2024, 11, 30)

    expect(getDailyCompletionStats([habit], [], date)).toEqual({
      completed: 0,
      opportunities: 0,
      percentage: 0
    })
    expect(
      getDailyCompletionStats(
        [habit],
        [makeCompletion('late-created', '2024-12-30')],
        date
      )
    ).toEqual({ completed: 1, opportunities: 1, percentage: 100 })
  })
})
