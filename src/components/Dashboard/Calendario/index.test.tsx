import '@testing-library/jest-dom'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { Provider } from 'react-redux'
import { demoHabits } from '../../../store/demoData'
import { createAppStore } from '../../../store'
import { PersistedState, writePersistedState } from '../../../store/persistence'
import { CompletionDate } from '../../../models/HabitCompletion'
import { Habit } from '../../../models/Habit'
import { getWeekStart } from '../../../store/dashboardMetrics'
import { addDays, getLocalDateKey } from '../../../store/streaks'
import Conclusao from '../Conclusao'
import FrequenciaSemanal from '../FrequenciaSemanal'
import TodosHabitos from '../TodosHabitos'
import Calendario from './index'
import { supabase } from '../../../lib/supabase'

const mockSuccessfulSupabase = () => {
  const result = { data: null, error: null }
  const query: any = {
    insert: jest.fn(() => query),
    update: jest.fn(() => query),
    upsert: jest.fn(() => query),
    delete: jest.fn(() => query),
    select: jest.fn(() => query),
    eq: jest.fn(() => query),
    in: jest.fn(() => query),
    order: jest.fn(() => query),
    range: jest.fn(async () => ({ data: [], error: null })),
    maybeSingle: jest.fn(async () => ({ data: null, error: null })),
    single: jest.fn(async () => result),
    then: (
      resolve: (value: typeof result) => unknown,
      reject?: (reason: unknown) => unknown
    ) => Promise.resolve(result).then(resolve, reject)
  }
  ;(supabase.from as jest.Mock).mockImplementation(() => query)
}

const savedState = (
  completions: PersistedState['completions']
): PersistedState => ({
  habits: demoHabits,
  completions,
  filters: {},
  notifications: { items: [], readIds: [] },
  profile: { name: 'Rafael' }
})

const CalendarSelectionHarness = ({
  includeHabits = false,
  includeFrequency = false
}: {
  includeHabits?: boolean
  includeFrequency?: boolean
}) => {
  const [selectedDate, setSelectedDate] = useState<CompletionDate | null>(() =>
    getLocalDateKey()
  )

  return (
    <>
      <Calendario selectedDate={selectedDate} onSelectDate={setSelectedDate} />
      {includeHabits && <TodosHabitos selectedDate={selectedDate} />}
      {includeFrequency && <FrequenciaSemanal selectedDate={selectedDate} />}
    </>
  )
}

describe('activity calendar', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mockSuccessfulSupabase()
  })

  it('does not allow selecting a future date', () => {
    const appStore = createAppStore(window.localStorage)
    const onSelectDate = jest.fn()
    render(
      <Provider store={appStore}>
        <Calendario
          selectedDate={getLocalDateKey()}
          onSelectDate={onSelectDate}
        />
      </Provider>
    )
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const tomorrowKey = getLocalDateKey(tomorrow)
    const button = screen.getByRole('button', {
      name: `${new Date(`${tomorrowKey}T00:00:00`).toLocaleDateString('pt-BR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })}, 0 conclusões`
    })
    fireEvent.click(button)
    expect(onSelectDate).not.toHaveBeenCalled()
  })

  it('shows the current month and navigates to adjacent months', () => {
    const appStore = createAppStore(window.localStorage)
    render(
      <Provider store={appStore}>
        <CalendarSelectionHarness />
      </Provider>
    )
    const now = new Date()
    const currentMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    ).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    const previousMonth = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1
    ).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

    expect(screen.getByText(currentMonth)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Mês anterior' }))
    expect(screen.getByText(previousMonth)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Próximo mês' }))
    expect(screen.getByText(currentMonth)).toBeInTheDocument()
  })

  it('keeps the selected day completions when navigating between months', () => {
    const todayKey = getLocalDateKey()
    writePersistedState(
      savedState([
        {
          id: 'today-completion',
          habitId: 'demo-running',
          date: todayKey
        }
      ])
    )
    const appStore = createAppStore(window.localStorage)
    render(
      <Provider store={appStore}>
        <CalendarSelectionHarness />
      </Provider>
    )
    const selectedDateLabel = new Date(
      `${todayKey}T00:00:00`
    ).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })

    expect(
      screen.getByText(`Conclusões em ${selectedDateLabel}`)
    ).toBeInTheDocument()
    expect(screen.getByText('Correr 2 km')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Mês anterior' }))

    expect(
      screen.getByText(`Conclusões em ${selectedDateLabel}`)
    ).toBeInTheDocument()
    expect(screen.getByText('Correr 2 km')).toBeInTheDocument()

    const otherDate = new Date(
      new Date().getFullYear(),
      new Date().getMonth() - 1,
      1
    )
    const otherDateLabel = otherDate.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'long'
    })
    fireEvent.click(
      screen.getByRole('button', {
        name: `${otherDate.toLocaleDateString('pt-BR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        })}, 0 conclusões`
      })
    )

    expect(
      screen.getByText(`Conclusões em ${otherDateLabel}`)
    ).toBeInTheDocument()
    expect(
      screen.getByText('Nenhum hábito concluído nesta data.')
    ).toBeInTheDocument()
    expect(
      screen.queryByText(`Conclusões em ${selectedDateLabel}`)
    ).not.toBeInTheDocument()
  })

  it('shows the habits recorded on a selected past day in the habits block', () => {
    const pastDate = getLocalDateKey(addDays(new Date(), -1))
    writePersistedState(
      savedState([
        {
          id: 'past-completion',
          habitId: 'demo-running',
          date: pastDate as `${number}-${number}-${number}`
        }
      ])
    )
    const appStore = createAppStore(window.localStorage)
    render(
      <Provider store={appStore}>
        <CalendarSelectionHarness includeHabits />
      </Provider>
    )

    if (pastDate.slice(0, 7) !== getLocalDateKey().slice(0, 7)) {
      fireEvent.click(screen.getByRole('button', { name: 'Mês anterior' }))
    }
    fireEvent.click(
      screen.getByRole('button', {
        name: `${new Date(`${pastDate}T00:00:00`).toLocaleDateString('pt-BR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        })}, 1 conclusões`
      })
    )

    expect(
      screen.getByText(
        `Conclusões em ${new Date(`${pastDate}T00:00:00`).toLocaleDateString(
          'pt-BR',
          { day: 'numeric', month: 'long' }
        )}`
      )
    ).toBeInTheDocument()
    expect(
      screen.getByRole('checkbox', {
        name: `Marcar Correr 2 km como concluído em ${new Date(
          `${pastDate}T00:00:00`
        ).toLocaleDateString('pt-BR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        })}`
      })
    ).toBeChecked()
  })

  it('marks and unmarks a habit for the selected past date', async () => {
    const dailyHabit: Habit = {
      ...demoHabits[0],
      id: 'daily-habit',
      name: 'Hábito diário',
      daysOfWeek: [
        'monday',
        'tuesday',
        'wednesday',
        'thursday',
        'friday',
        'saturday',
        'sunday'
      ]
    }
    writePersistedState({
      ...savedState([]),
      habits: [dailyHabit]
    })
    const appStore = createAppStore(window.localStorage)
    render(
      <Provider store={appStore}>
        <CalendarSelectionHarness includeHabits />
      </Provider>
    )
    const pastDate = getLocalDateKey(addDays(new Date(), -1))
    const dateLabel = new Date(`${pastDate}T00:00:00`).toLocaleDateString(
      'pt-BR',
      { day: 'numeric', month: 'long', year: 'numeric' }
    )

    if (pastDate.slice(0, 7) !== getLocalDateKey().slice(0, 7)) {
      fireEvent.click(screen.getByRole('button', { name: 'Mês anterior' }))
    }
    fireEvent.click(
      screen.getByRole('button', { name: `${dateLabel}, 0 conclusões` })
    )

    const historicalCheckbox = screen.getByRole('checkbox', {
      name: `Marcar Hábito diário como concluído em ${dateLabel}`
    })
    expect(historicalCheckbox).not.toBeChecked()
    fireEvent.click(historicalCheckbox)
    await waitFor(() => expect(historicalCheckbox).toBeChecked())
    await waitFor(() => expect(appStore.getState().completions).toHaveLength(1))
    expect(appStore.getState().completions[0].date).toBe(pastDate)
    await act(async () => {
      await Promise.resolve()
    })

    fireEvent.click(historicalCheckbox)
    await waitFor(() => expect(historicalCheckbox).not.toBeChecked())
    await waitFor(() => expect(appStore.getState().completions).toHaveLength(0))
  })

  it('updates frequency for all days in the week selected in the calendar', async () => {
    const dailyHabit: Habit = {
      ...demoHabits[0],
      id: 'daily-frequency-habit',
      name: 'Hábito diário',
      daysOfWeek: [
        'monday',
        'tuesday',
        'wednesday',
        'thursday',
        'friday',
        'saturday',
        'sunday'
      ]
    }
    writePersistedState({
      ...savedState([]),
      habits: [dailyHabit]
    })
    const appStore = createAppStore(window.localStorage)
    render(
      <Provider store={appStore}>
        <CalendarSelectionHarness includeHabits includeFrequency />
      </Provider>
    )
    let displayedMonth = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1
    )
    const previousWeekStart = addDays(getWeekStart(new Date()), -7)

    for (let index = 0; index < 7; index += 1) {
      const date = addDays(previousWeekStart, index)
      const targetMonthIndex = date.getFullYear() * 12 + date.getMonth()
      let displayedMonthIndex =
        displayedMonth.getFullYear() * 12 + displayedMonth.getMonth()

      while (displayedMonthIndex !== targetMonthIndex) {
        const monthDirection = targetMonthIndex < displayedMonthIndex ? -1 : 1
        fireEvent.click(
          screen.getByRole('button', {
            name: monthDirection < 0 ? 'Mês anterior' : 'Próximo mês'
          })
        )
        displayedMonth = new Date(
          displayedMonth.getFullYear(),
          displayedMonth.getMonth() + monthDirection,
          1
        )
        displayedMonthIndex =
          displayedMonth.getFullYear() * 12 + displayedMonth.getMonth()
      }

      const fullDateLabel = date.toLocaleDateString('pt-BR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
      const chartDateLabel = date.toLocaleDateString('pt-BR', {
        day: 'numeric',
        month: 'long'
      })
      fireEvent.click(
        screen.getByRole('button', {
          name: `${fullDateLabel}, 0 conclusões`
        })
      )

      const frequencyDay = () =>
        screen.getByRole('group', {
          name: `${chartDateLabel}: 1 conclusões`
        })
      const habitCheckbox = screen.getByRole('checkbox', {
        name: `Marcar Hábito diário como concluído em ${fullDateLabel}`
      })

      expect(
        screen.getByRole('group', {
          name: `${chartDateLabel}: 0 conclusões`
        })
      ).toBeInTheDocument()
      fireEvent.click(habitCheckbox)
      await waitFor(() => expect(frequencyDay()).toBeInTheDocument())
      await act(async () => {
        await Promise.resolve()
      })
      fireEvent.click(habitCheckbox)
      await waitFor(() =>
        expect(
          screen.getByRole('group', {
            name: `${chartDateLabel}: 0 conclusões`
          })
        ).toBeInTheDocument()
      )
    }
  })

  it('updates today when a habit is marked and unmarked', async () => {
    const weekdayNames = [
      'sunday',
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday'
    ] as const
    const todayHabit = {
      ...demoHabits[0],
      id: 'today-habit',
      name: 'Hábito de hoje',
      daysOfWeek: [weekdayNames[new Date().getDay()]]
    }
    writePersistedState({
      ...savedState([]),
      habits: [todayHabit]
    })
    const appStore = createAppStore(window.localStorage)
    render(
      <Provider store={appStore}>
        <CalendarSelectionHarness includeHabits includeFrequency />
        <Conclusao />
      </Provider>
    )

    expect(screen.getByText('0%', { selector: 'strong' })).toBeInTheDocument()
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: 'Marcar Hábito de hoje como concluído hoje'
      })
    )
    await waitFor(() =>
      expect(
        screen.getByText('100%', { selector: 'strong' })
      ).toBeInTheDocument()
    )
    await act(async () => {
      await Promise.resolve()
    })
    const todayLabel = new Date(
      `${getLocalDateKey()}T00:00:00`
    ).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })
    expect(
      screen.getByRole('group', {
        name: new RegExp(`${todayLabel}: 1 conclusões`)
      })
    ).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('checkbox', {
        name: 'Marcar Hábito de hoje como concluído hoje'
      })
    )
    await waitFor(() =>
      expect(screen.getByText('0%', { selector: 'strong' })).toBeInTheDocument()
    )
  })
})
