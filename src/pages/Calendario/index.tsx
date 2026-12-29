import { useMemo, useState } from 'react'
import { Habit } from '../../models/Habit'
import { CompletionDate } from '../../models/HabitCompletion'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  getDailyCompletionStats,
  getHabitsScheduledForDate,
  getMonthCalendarDays
} from '../../store/dashboardMetrics'
import { getLocalDateKey, parseDateKey } from '../../store/streaks'
import { toggleCompletionSupabase } from '../../store/supabaseWritesSlice'
import * as S from './styles'

const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

type DayStatus = 'none' | 'partial' | 'complete'

const CalendarioPage = () => {
  const dispatch = useAppDispatch()
  const habits = useAppSelector((state) => state.habits)
  const completions = useAppSelector((state) => state.completions)
  const supabaseData = useAppSelector((state) => state.supabaseData)
  const todayKey = getLocalDateKey()
  const [displayedMonth, setDisplayedMonth] = useState(
    () =>
      new Date(
        parseDateKey(todayKey).getFullYear(),
        parseDateKey(todayKey).getMonth(),
        1
      )
  )
  const [selectedDate, setSelectedDate] = useState<CompletionDate>(todayKey)

  const monthDays = useMemo(
    () =>
      getMonthCalendarDays(
        displayedMonth.getFullYear(),
        displayedMonth.getMonth()
      ),
    [displayedMonth]
  )

  const getDayStatus = (dateKey: CompletionDate): DayStatus => {
    const stats = getDailyCompletionStats(
      habits,
      completions,
      parseDateKey(dateKey)
    )
    if (stats.completed === 0) return 'none'
    return stats.completed >= stats.opportunities ? 'complete' : 'partial'
  }

  const selectedDateValue = parseDateKey(selectedDate)
  const selectedStats = getDailyCompletionStats(
    habits,
    completions,
    selectedDateValue
  )
  const scheduledHabits = getHabitsScheduledForDate(habits, selectedDateValue)
  const completionIds = new Set(
    completions
      .filter(({ date }) => date === selectedDate)
      .map(({ habitId }) => habitId)
  )
  const selectedHabits = scheduledHabits
    .concat(
      habits.filter(
        (habit) =>
          habit.status === 'active' &&
          completionIds.has(habit.id) &&
          !scheduledHabits.some(({ id }) => id === habit.id)
      )
    )
    .sort((left, right) => left.name.localeCompare(right.name, 'pt-BR'))

  const selectedDateLabel = selectedDateValue.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
  const monthLabel = displayedMonth.toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric'
  })

  const changeMonth = (amount: number) => {
    setDisplayedMonth(
      (month) => new Date(month.getFullYear(), month.getMonth() + amount, 1)
    )
  }

  const toggleHabit = (habit: Habit) => {
    dispatch(
      toggleCompletionSupabase({
        habitId: habit.id,
        habitName: habit.name,
        date: selectedDate,
        completed: !completionIds.has(habit.id)
      })
    )
  }

  if (supabaseData.loading) {
    return <S.StatusMessage>Carregando calendário...</S.StatusMessage>
  }

  if (supabaseData.error) {
    return (
      <S.StatusMessage data-error="true" role="alert">
        Não foi possível carregar o calendário: {supabaseData.error}
      </S.StatusMessage>
    )
  }

  return (
    <S.Page>
      <S.Header>
        <h1>Calendário</h1>
        <p>
          Visualize seu histórico, acompanhe as conclusões e registre atividades
          em datas anteriores.
        </p>
      </S.Header>

      <S.Content>
        <S.CalendarCard>
          <S.CalendarHeader>
            <h2>{monthLabel}</h2>
            <div>
              <button
                type="button"
                aria-label="Mês anterior"
                onClick={() => changeMonth(-1)}
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Próximo mês"
                onClick={() => changeMonth(1)}
              >
                ›
              </button>
            </div>
          </S.CalendarHeader>

          <S.Weekdays>
            {weekdays.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </S.Weekdays>

          <S.CalendarGrid>
            {monthDays.map((dateKey, index) =>
              dateKey ? (
                <S.Day
                  key={dateKey}
                  type="button"
                  $today={dateKey === todayKey}
                  $selected={dateKey === selectedDate}
                  $future={dateKey > todayKey}
                  $status={getDayStatus(dateKey)}
                  disabled={dateKey > todayKey}
                  aria-label={`${parseDateKey(dateKey).toLocaleDateString(
                    'pt-BR',
                    {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    }
                  )}, ${getDayStatus(dateKey)}`}
                  aria-pressed={dateKey === selectedDate}
                  onClick={() => setSelectedDate(dateKey)}
                >
                  {Number(dateKey.slice(-2))}
                </S.Day>
              ) : (
                <span key={`empty-${index}`} />
              )
            )}
          </S.CalendarGrid>

          <S.Legend aria-label="Legenda do calendário">
            <span>
              <i className="none" />
              Nenhuma conclusão
            </span>
            <span>
              <i className="partial" />
              Conclusão parcial
            </span>
            <span>
              <i className="complete" />
              Todas concluídas
            </span>
          </S.Legend>
        </S.CalendarCard>

        <S.SummaryCard>
          <S.SummaryHeader>
            <h2>{selectedDateLabel}</h2>
            <span>Resumo da data selecionada</span>
          </S.SummaryHeader>

          <S.SummaryMetrics>
            <div>
              <strong>{selectedStats.opportunities}</strong>
              <span>Previstos</span>
            </div>
            <div>
              <strong>{selectedStats.completed}</strong>
              <span>Concluídos</span>
            </div>
            <div>
              <strong>{selectedStats.percentage}%</strong>
              <span>Conclusão</span>
            </div>
          </S.SummaryMetrics>

          <S.HabitList>
            {selectedHabits.map((habit) => (
              <S.HabitRow key={habit.id} $color={habit.color}>
                <input
                  type="checkbox"
                  checked={completionIds.has(habit.id)}
                  aria-label={`Marcar ${habit.name} como concluído em ${selectedDateLabel}`}
                  onChange={() => toggleHabit(habit)}
                />
                <div>
                  <strong>{habit.name}</strong>
                  {habit.description && <span>{habit.description}</span>}
                </div>
              </S.HabitRow>
            ))}
            {selectedHabits.length === 0 && (
              <S.EmptyState>
                Nenhum hábito previsto ou concluído nesta data.
              </S.EmptyState>
            )}
          </S.HabitList>
        </S.SummaryCard>
      </S.Content>
    </S.Page>
  )
}

export default CalendarioPage
