import { useAppSelector } from '../../../store/hooks'
import { CompletionDate } from '../../../models/HabitCompletion'
import { getWeeklyCompletionCounts } from '../../../store/dashboardMetrics'
import { getLocalDateKey, parseDateKey } from '../../../store/streaks'
import * as S from './styles'

const weekdays = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

interface FrequenciaSemanalProps {
  selectedDate?: CompletionDate | null
}

const FrequenciaSemanal = ({ selectedDate }: FrequenciaSemanalProps) => {
  const completions = useAppSelector((state) => state.completions)
  const todayKey = getLocalDateKey()
  const referenceDate = selectedDate ? parseDateKey(selectedDate) : new Date()
  const frequency = getWeeklyCompletionCounts(completions, referenceDate)
  const maxCount = Math.max(...frequency.map(({ count }) => count), 1)

  return (
    <S.FrequencyCard>
      <S.CardHeading>
        <div>
          <h2>Frequência semanal</h2>
          <span>Conclusões por dia</span>
        </div>
        <S.RoundArrow aria-label="Ver frequência">↗</S.RoundArrow>
      </S.CardHeading>
      <S.Chart>
        {frequency.map(({ date, dateKey, count }, index) => (
          <S.BarWrapper
            key={dateKey}
            role="group"
            aria-label={`${date.toLocaleDateString('pt-BR', {
              day: 'numeric',
              month: 'long'
            })}: ${count} conclusões`}
          >
            <b>{count}</b>
            <S.Bar
              $height={count === 0 ? 0 : (count / maxCount) * 70}
              $active={dateKey === todayKey}
            />
            <span>{weekdays[index]}</span>
          </S.BarWrapper>
        ))}
      </S.Chart>
    </S.FrequencyCard>
  )
}

export default FrequenciaSemanal
