import { useAppSelector } from '../../../store/hooks'
import {
  getDailyCompletionStats,
  getWeeklyStats
} from '../../../store/dashboardMetrics'
import * as S from './styles'

const Conclusao = () => {
  const habits = useAppSelector((state) => state.habits)
  const completions = useAppSelector((state) => state.completions)
  const today = new Date()
  const dailyStats = getDailyCompletionStats(habits, completions, today)
  const weeklyStats = getWeeklyStats(habits, completions, today)

  return (
    <S.CompletionCard>
      <S.CardHeading>
        <div>
          <h2>Conclusão</h2>
          <span>Percentual de hoje</span>
        </div>
        <S.RoundArrow aria-label="Ver conclusão">↗</S.RoundArrow>
      </S.CardHeading>
      <S.ProgressRing $percentage={dailyStats.percentage}>
        <strong>{dailyStats.percentage}%</strong>
        <span>Hoje</span>
        <small>
          {dailyStats.completed} de {dailyStats.opportunities} hábitos
        </small>
      </S.ProgressRing>
      <S.Metrics>
        <span>
          Média semanal <b>{weeklyStats.average}%</b>
        </span>
        <span>
          Semana passada <b>{weeklyStats.previous.percentage}%</b>
        </span>
        <span>
          Esta semana <b>{weeklyStats.current.percentage}%</b>
        </span>
      </S.Metrics>
    </S.CompletionCard>
  )
}

export default Conclusao
