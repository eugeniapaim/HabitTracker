import { ChangeEvent, useMemo, useState } from 'react'
import { Habit } from '../../models/Habit'
import { CompletionDate } from '../../models/HabitCompletion'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  getDailyCompletionStats,
  getHabitsScheduledForDate,
  getWeeklyCompletionCounts,
  getWeeklyStats
} from '../../store/dashboardMetrics'
import { getLocalDateKey, parseDateKey } from '../../store/streaks'
import { toggleCompletionSupabase } from '../../store/supabaseWritesSlice'
import * as S from './styles'

type Page = 'dashboard' | 'habitos' | 'calendario' | 'conclusoes'

interface ConclusoesProps {
  onNavigate: (page: Page) => void
}

const Conclusoes = ({ onNavigate }: ConclusoesProps) => {
  const dispatch = useAppDispatch()
  const habits = useAppSelector((state) => state.habits)
  const completions = useAppSelector((state) => state.completions)
  const supabaseData = useAppSelector((state) => state.supabaseData)
  const todayKey = getLocalDateKey()
  const [selectedDate, setSelectedDate] = useState<CompletionDate>(todayKey)
  const selectedDateValue = parseDateKey(selectedDate)
  const stats = useMemo(
    () => getDailyCompletionStats(habits, completions, selectedDateValue),
    [completions, habits, selectedDateValue]
  )
  const scheduledHabits = useMemo(
    () => getHabitsScheduledForDate(habits, selectedDateValue),
    [habits, selectedDateValue]
  )
  const completionIds = useMemo(
    () =>
      new Set(
        completions
          .filter(({ date }) => date === selectedDate)
          .map(({ habitId }) => habitId)
      ),
    [completions, selectedDate]
  )
  const selectedHabits = useMemo(
    () =>
      scheduledHabits
        .concat(
          habits.filter(
            (habit) =>
              habit.status === 'active' &&
              completionIds.has(habit.id) &&
              !scheduledHabits.some(({ id }) => id === habit.id)
          )
        )
        .sort((left, right) => left.name.localeCompare(right.name, 'pt-BR')),
    [completionIds, habits, scheduledHabits]
  )
  const completedHabits = selectedHabits.filter(({ id }) =>
    completionIds.has(id)
  )
  const pendingHabits = selectedHabits.filter(
    ({ id }) => !completionIds.has(id)
  )
  const weeklyStats = useMemo(
    () => getWeeklyStats(habits, completions, selectedDateValue),
    [completions, habits, selectedDateValue]
  )
  const weeklyCounts = useMemo(
    () => getWeeklyCompletionCounts(completions, selectedDateValue),
    [completions, selectedDateValue]
  )
  const pending = Math.max(stats.opportunities - stats.completed, 0)
  const dateLabel = selectedDateValue.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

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

  const handleDateChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value as CompletionDate
    if (value && value <= todayKey) setSelectedDate(value)
  }

  const getContextMessage = () => {
    if (stats.opportunities === 0) {
      return 'Nenhum hábito estava previsto para esta data.'
    }
    if (stats.percentage === 100) {
      return 'Excelente! Todos os hábitos previstos foram concluídos.'
    }
    if (stats.percentage >= 50) {
      return 'Bom progresso. Continue concluindo os hábitos pendentes.'
    }
    return 'Você pode retomar o progresso concluindo os hábitos pendentes.'
  }

  if (supabaseData.loading) {
    return <S.StatusMessage>Carregando suas conclusões...</S.StatusMessage>
  }

  if (supabaseData.error) {
    return (
      <S.StatusMessage data-error="true" role="alert">
        Não foi possível carregar suas conclusões: {supabaseData.error}
      </S.StatusMessage>
    )
  }

  const renderHabit = (habit: Habit) => (
    <S.HabitRow key={habit.id} $color={habit.color}>
      <input
        type="checkbox"
        checked={completionIds.has(habit.id)}
        aria-label={`Marcar ${habit.name} como concluído em ${dateLabel}`}
        onChange={() => toggleHabit(habit)}
      />
      <div>
        <strong>{habit.name}</strong>
        {habit.description && <span>{habit.description}</span>}
      </div>
    </S.HabitRow>
  )

  return (
    <S.Page>
      <S.Header>
        <div>
          <h1>Minhas Conclusões</h1>
          <p>Acompanhe seu progresso diário e consulte seu histórico.</p>
        </div>
        <label>
          Data selecionada
          <input
            type="date"
            value={selectedDate}
            max={todayKey}
            onChange={handleDateChange}
          />
        </label>
      </S.Header>

      <S.Metrics aria-label="Indicadores de conclusão">
        <S.MetricCard $accent="#d9ed61">
          <span>{stats.opportunities}</span>
          <div>
            <strong>Previstos</strong>
            <small>Total de hábitos previstos</small>
          </div>
        </S.MetricCard>
        <S.MetricCard $accent="#cfe4d2">
          <span>{stats.completed}</span>
          <div>
            <strong>Concluídos</strong>
            <small>Hábitos concluídos</small>
          </div>
        </S.MetricCard>
        <S.MetricCard $accent="#f3dfbd">
          <span>{pending}</span>
          <div>
            <strong>Pendentes</strong>
            <small>Hábitos pendentes</small>
          </div>
        </S.MetricCard>
        <S.MetricCard $accent="#e3dff8">
          <span>{stats.percentage}%</span>
          <div>
            <strong>Percentual</strong>
            <small>Conclusão da data</small>
          </div>
        </S.MetricCard>
      </S.Metrics>

      <S.ProgressCard>
        <div>
          <h2>Progresso diário</h2>
          <p>{getContextMessage()}</p>
          <S.ProgressBar
            role="progressbar"
            aria-label="Progresso diário"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={stats.percentage}
          >
            <S.ProgressValue $percentage={stats.percentage} />
          </S.ProgressBar>
        </div>
        <S.ProgressPercent>{stats.percentage}%</S.ProgressPercent>
      </S.ProgressCard>

      <S.Content>
        <S.ListCard>
          <S.ListHeading>
            <h2>Concluídos</h2>
            <span>{completedHabits.length}</span>
          </S.ListHeading>
          <S.HabitList>
            {completedHabits.map(renderHabit)}
            {completedHabits.length === 0 && (
              <S.EmptyState>Nenhum hábito concluído nesta data.</S.EmptyState>
            )}
          </S.HabitList>
        </S.ListCard>

        <S.ListCard>
          <S.ListHeading>
            <h2>Pendentes</h2>
            <span>{pendingHabits.length}</span>
          </S.ListHeading>
          <S.HabitList>
            {pendingHabits.map(renderHabit)}
            {pendingHabits.length === 0 && (
              <S.EmptyState>Nenhum hábito pendente nesta data.</S.EmptyState>
            )}
          </S.HabitList>
        </S.ListCard>

        <S.HistoryCard>
          <S.HistoryHeader>
            <div>
              <h2>Resumo dos últimos 7 dias</h2>
              <span>
                Média semanal: {weeklyStats.average}% · Este período:{' '}
                {weeklyStats.current.completed} conclusões
              </span>
            </div>
            <button type="button" onClick={() => onNavigate('calendario')}>
              Abrir Calendário
            </button>
          </S.HistoryHeader>
          <S.HistoryGrid>
            {weeklyCounts.map(({ date, count }) => (
              <S.HistoryDay key={date.toISOString()}>
                <strong>{count}</strong>
                <span>
                  {date.toLocaleDateString('pt-BR', {
                    weekday: 'short',
                    day: 'numeric'
                  })}
                </span>
              </S.HistoryDay>
            ))}
          </S.HistoryGrid>
        </S.HistoryCard>
      </S.Content>
    </S.Page>
  )
}

export default Conclusoes
