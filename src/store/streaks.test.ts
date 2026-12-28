import { Habit } from '../models/Habit'
import { HabitCompletion } from '../models/HabitCompletion'
import { calculateBestStreak, calculateCurrentStreak } from './streaks'

const makeHabit = (daysOfWeek: Habit['daysOfWeek']): Habit => ({
  id: 'habit-1',
  name: 'Teste',
  color: '#111111',
  daysOfWeek,
  createdAt: '2024-01-01T00:00:00.000Z',
  status: 'active'
})

const completions = (dates: string[]): HabitCompletion[] =>
  dates.map((date, index) => ({
    id: `completion-${index}`,
    habitId: 'habit-1',
    date: date as `${number}-${number}-${number}`
  }))

describe('habit streak calculations', () => {
  it('calculates several consecutive days for a daily habit', () => {
    const habit = makeHabit([
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
      'sunday'
    ])
    const history = completions([
      '2024-01-08',
      '2024-01-09',
      '2024-01-10',
      '2024-01-11'
    ])

    expect(calculateCurrentStreak(habit, history, new Date(2024, 0, 11))).toBe(
      4
    )
  })

  it('counts consecutive scheduled occurrences three times per week', () => {
    const habit = makeHabit(['monday', 'wednesday', 'friday'])
    const history = completions(['2024-01-01', '2024-01-03', '2024-01-05'])

    expect(calculateCurrentStreak(habit, history, new Date(2024, 0, 5))).toBe(3)
  })

  it('interrupts the current streak after a missed scheduled day', () => {
    const habit = makeHabit(['monday', 'wednesday', 'friday'])
    const history = completions(['2024-01-01', '2024-01-03'])

    expect(calculateCurrentStreak(habit, history, new Date(2024, 0, 8))).toBe(0)
  })

  it('keeps a record higher than the current streak', () => {
    const habit = makeHabit(['monday', 'wednesday', 'friday'])
    const history = completions([
      '2024-01-01',
      '2024-01-03',
      '2024-01-05',
      '2024-01-12'
    ])

    expect(calculateCurrentStreak(habit, history, new Date(2024, 0, 12))).toBe(
      1
    )
    expect(calculateBestStreak(habit, history, new Date(2024, 0, 12))).toBe(3)
  })

  it('does not interrupt when today is scheduled but unfinished', () => {
    const habit = makeHabit(['monday', 'wednesday', 'friday'])
    const history = completions(['2024-01-01', '2024-01-03'])

    expect(calculateCurrentStreak(habit, history, new Date(2024, 0, 5))).toBe(2)
  })

  it('recalculates the record after changing or removing past completions', () => {
    const habit = makeHabit(['monday', 'wednesday', 'friday'])
    const original = completions(['2024-01-01', '2024-01-03', '2024-01-05'])
    expect(calculateBestStreak(habit, original, new Date(2024, 0, 5))).toBe(3)

    const removed = completions(['2024-01-01', '2024-01-05'])
    expect(calculateBestStreak(habit, removed, new Date(2024, 0, 5))).toBe(1)
  })

  it('counts completions recorded before createdAt in streak calculations', () => {
    const habit = {
      ...makeHabit(['monday']),
      createdAt: '2024-01-08T00:00:00.000Z'
    }
    const history = completions(['2024-01-01', '2024-01-08'])

    expect(calculateCurrentStreak(habit, history, new Date(2024, 0, 8))).toBe(2)
    expect(calculateBestStreak(habit, history, new Date(2024, 0, 8))).toBe(2)
  })
})
