import { createSelector } from '@reduxjs/toolkit'
import { Habit } from '../models/Habit'
import { CompletionDate } from '../models/HabitCompletion'
import { RootState } from './index'
import { getHabitsScheduledForDate } from './dashboardMetrics'
import { HabitFilter, HabitSort, WeekdayFilter } from './slices/filtersSlice'
import { calculateCurrentStreak, parseDateKey } from './streaks'
import { Weekday } from '../models/Weekday'

const getFilter = (state: RootState): HabitFilter =>
  state.filters.habitFilter ?? 'active'

const getSort = (state: RootState): HabitSort =>
  state.filters.habitSort ?? 'createdAt'

const getSearchQuery = (state: RootState) =>
  (state.filters.searchQuery ?? '').trim().toLocaleLowerCase('pt-BR')

const getWeekdayFilter = (state: RootState): WeekdayFilter =>
  state.filters.weekdayFilter ?? 'all'

const compareBySort = (
  left: Habit,
  right: Habit,
  sort: HabitSort,
  completions: RootState['completions'],
  date: CompletionDate
) => {
  if (sort === 'name') {
    return left.name.localeCompare(right.name, 'pt-BR', {
      sensitivity: 'base'
    })
  }
  if (sort === 'streak') {
    return (
      calculateCurrentStreak(right, completions, parseDateKey(date)) -
      calculateCurrentStreak(left, completions, parseDateKey(date))
    )
  }
  return Date.parse(left.createdAt) - Date.parse(right.createdAt)
}

export const selectVisibleHabits = createSelector(
  [
    (state: RootState) => state.habits,
    (state: RootState) => state.completions,
    getFilter,
    getSort,
    getSearchQuery,
    getWeekdayFilter,
    (_state: RootState, date: CompletionDate) => date,
    (_state: RootState, _date: CompletionDate, isHistoricalDate: boolean) =>
      isHistoricalDate
  ],
  (
    habits,
    completions,
    habitFilter,
    habitSort,
    searchQuery,
    weekdayFilter,
    date,
    isHistoricalDate
  ) => {
    const dateKey = date
    const completedHabitIds = new Set(
      completions
        .filter((completion) => completion.date === dateKey)
        .map(({ habitId }) => habitId)
    )

    let filteredHabits: Habit[]
    if (isHistoricalDate) {
      const weekday = [
        'sunday',
        'monday',
        'tuesday',
        'wednesday',
        'thursday',
        'friday',
        'saturday'
      ][parseDateKey(dateKey).getDay()] as Weekday
      filteredHabits = habits.filter(
        (habit) =>
          habit.status === 'active' &&
          (habit.daysOfWeek.includes(weekday) ||
            completedHabitIds.has(habit.id))
      )
    } else {
      const scheduledHabitIds = new Set(
        getHabitsScheduledForDate(habits, parseDateKey(dateKey)).map(
          ({ id }) => id
        )
      )
      filteredHabits = habits.filter((habit) => {
        switch (habitFilter) {
          case 'all':
            return habit.status === 'active'
          case 'completed-today':
            return (
              habit.status === 'active' &&
              scheduledHabitIds.has(habit.id) &&
              completedHabitIds.has(habit.id)
            )
          case 'pending-today':
            return (
              habit.status === 'active' &&
              scheduledHabitIds.has(habit.id) &&
              !completedHabitIds.has(habit.id)
            )
          case 'archived':
            return habit.status === 'archived'
          default:
            return habit.status === 'active'
        }
      })
    }

    const matchingHabits = filteredHabits.filter((habit) => {
      const matchesSearch =
        !searchQuery ||
        habit.name.toLocaleLowerCase('pt-BR').includes(searchQuery)
      const matchesWeekday =
        weekdayFilter === 'all' || habit.daysOfWeek.includes(weekdayFilter)

      return matchesSearch && matchesWeekday
    })

    return matchingHabits
      .map((habit, index) => ({ habit, index }))
      .sort(
        (left, right) =>
          compareBySort(
            left.habit,
            right.habit,
            habitSort,
            completions,
            dateKey
          ) || left.index - right.index
      )
      .map(({ habit }) => habit)
  }
)
