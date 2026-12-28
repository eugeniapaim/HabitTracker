import { useMemo, useState } from 'react'
import {
  CompletionDate,
  HabitCompletion
} from '../../../models/HabitCompletion'
import { useAppSelector } from '../../../store/hooks'
import { getLocalDateKey } from '../../../store/streaks'
import { getMonthCalendarDays } from '../../../store/dashboardMetrics'
import * as S from './styles'

const weekdays = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

interface CalendarioProps {
  selectedDate: CompletionDate | null
  onSelectDate: (date: CompletionDate | null) => void
}

const Calendario = ({ selectedDate, onSelectDate }: CalendarioProps) => {
  const habits = useAppSelector((state) => state.habits)
  const completions = useAppSelector((state) => state.completions)
  const todayKey = getLocalDateKey()
  const today = new Date()
  const [displayedMonth, setDisplayedMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  )
  const monthDays = useMemo(
    () =>
      getMonthCalendarDays(
        displayedMonth.getFullYear(),
        displayedMonth.getMonth()
      ),
    [displayedMonth]
  )
  const completionCounts = useMemo(
    () =>
      completions.reduce<Record<string, number>>((counts, completion) => {
        counts[completion.date] = (counts[completion.date] ?? 0) + 1
        return counts
      }, {}),
    [completions]
  )
  const completedHabits = selectedDate
    ? completions
        .filter(({ date }) => date === selectedDate)
        .map((completion: HabitCompletion) =>
          habits.find(({ id }) => id === completion.habitId)
        )
        .filter((habit) => habit !== undefined)
    : []
  const monthLabel = displayedMonth.toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric'
  })
  const selectedDateLabel = selectedDate
    ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString('pt-BR', {
        day: 'numeric',
        month: 'long'
      })
    : ''

  const changeMonth = (amount: number) => {
    setDisplayedMonth(
      (month) => new Date(month.getFullYear(), month.getMonth() + amount, 1)
    )
  }

  return (
    <S.CalendarCard>
      <S.CardHeading>
        <div>
          <h2>Calendário de atividades</h2>
          <span>{monthLabel}</span>
        </div>
        <S.MonthNavigation>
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
        </S.MonthNavigation>
      </S.CardHeading>
      <S.Weekdays>
        {weekdays.map((day, index) => (
          <span key={`${day}-${index}`}>{day}</span>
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
              $intensity={Math.min(completionCounts[dateKey] ?? 0, 3)}
              aria-label={`${new Date(`${dateKey}T00:00:00`).toLocaleDateString(
                'pt-BR',
                {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                }
              )}, ${completionCounts[dateKey] ?? 0} conclusões`}
              aria-pressed={dateKey === selectedDate}
              onClick={() => {
                if (dateKey <= todayKey) onSelectDate(dateKey)
              }}
            >
              {Number(dateKey.slice(-2))}
            </S.Day>
          ) : (
            <span key={`empty-${index}`} />
          )
        )}
      </S.CalendarGrid>
      <S.CalendarLegend aria-label="Intensidade das conclusões">
        <span>
          <i className="muted" />
          Menos
        </span>
        <i className="low" />
        <i className="medium" />
        <i className="high" />
        <span>Mais</span>
      </S.CalendarLegend>
      {selectedDate && (
        <S.SelectedDay>
          <strong>Conclusões em {selectedDateLabel}</strong>
          {completedHabits.length ? (
            <ul>
              {completedHabits.map((habit, index) => (
                <li key={`${habit?.id}-${index}`}>{habit?.name}</li>
              ))}
            </ul>
          ) : (
            <span>Nenhum hábito concluído nesta data.</span>
          )}
        </S.SelectedDay>
      )}
    </S.CalendarCard>
  )
}

export default Calendario
