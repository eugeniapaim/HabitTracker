import { useMemo, useState } from 'react'
import { useAppSelector } from '../../store/hooks'
import {
  getHabitCompletionStats,
  getPeriodCompletionStats
} from '../../store/dashboardMetrics'
import { addDays, getLocalDateKey, parseDateKey } from '../../store/streaks'
import * as S from './styles'

type Period = '7' | '30' | '90'

const weekdayLabels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

const Estatisticas = () => {
  const habits = useAppSelector((state) => state.habits)
  const completions = useAppSelector((state) => state.completions)
  const supabaseData = useAppSelector((state) => state.supabaseData)
  const [period, setPeriod] = useState<Period>('30')
  const todayKey = getLocalDateKey()
  const today = useMemo(() => parseDateKey(todayKey), [todayKey])
  const end = useMemo(
    () => new Date(today.getFullYear(), today.getMonth(), today.getDate()),
    [today]
  )
  const periodDays = Number(period)
  const start = useMemo(
    () => addDays(end, -(periodDays - 1)),
    [end, periodDays]
  )
  const previousEnd = useMemo(() => addDays(start, -1), [start])
  const previousStart = useMemo(
    () => addDays(previousEnd, -(periodDays - 1)),
    [periodDays, previousEnd]
  )

  const currentStats = useMemo(
    () => getPeriodCompletionStats(habits, completions, start, end),
    [completions, habits, end, start]
  )
  const previousStats = useMemo(
    () =>
      getPeriodCompletionStats(habits, completions, previousStart, previousEnd),
    [completions, habits, previousEnd, previousStart]
  )

  const evolution = useMemo(
    () =>
      Array.from({ length: periodDays }, (_, index) => {
        const date = addDays(start, index)
        const dateKey = getLocalDateKey(date)
        const stats = getPeriodCompletionStats(habits, completions, date, date)
        return { date, dateKey, percentage: stats.percentage }
      }),
    [completions, habits, periodDays, start]
  )

  const weekdayFrequency = useMemo(
    () =>
      weekdayLabels.map((label, weekday) => {
        const count = completions.filter(({ date }) => {
          const completionDate = parseDateKey(date)
          return (
            date >= getLocalDateKey(start) &&
            date <= getLocalDateKey(end) &&
            completionDate.getDay() === weekday
          )
        }).length
        return { label, count }
      }),
    [completions, end, start]
  )
  const maximumFrequency = Math.max(
    ...weekdayFrequency.map(({ count }) => count),
    1
  )
  const maximumCount = Math.max(...weekdayFrequency.map(({ count }) => count))
  const minimumCount = Math.min(...weekdayFrequency.map(({ count }) => count))

  const habitPerformance = useMemo(
    () =>
      habits
        .filter(({ status }) => status === 'active')
        .map((habit) => ({
          habit,
          stats: getHabitCompletionStats(habit, completions, start, end)
        }))
        .sort(
          (left, right) =>
            right.stats.percentage - left.stats.percentage ||
            right.stats.completed - left.stats.completed ||
            left.habit.name.localeCompare(right.habit.name, 'pt-BR')
        ),
    [completions, habits, end, start]
  )

  const comparison = previousStats.percentage
    ? currentStats.percentage - previousStats.percentage
    : currentStats.percentage
  const hasPreviousComparison = previousStats.opportunities > 0

  if (supabaseData.loading) {
    return <S.StatusMessage>Carregando estatísticas...</S.StatusMessage>
  }

  if (supabaseData.error) {
    return (
      <S.StatusMessage data-error="true" role="alert">
        Não foi possível carregar as estatísticas: {supabaseData.error}
      </S.StatusMessage>
    )
  }

  const startLabel = start.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'short'
  })
  const endLabel = end.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'short'
  })

  return (
    <S.Page>
      <S.Header>
        <div>
          <h1>Estatísticas</h1>
          <p>
            Analise seu desempenho, sua frequência e a evolução dos seus
            hábitos.
          </p>
        </div>
        <label>
          Período
          <select
            aria-label="Selecionar período das estatísticas"
            value={period}
            onChange={(event) => setPeriod(event.target.value as Period)}
          >
            <option value="7">Últimos 7 dias</option>
            <option value="30">Últimos 30 dias</option>
            <option value="90">Últimos 90 dias</option>
          </select>
        </label>
      </S.Header>

      <S.Metrics aria-label="Indicadores gerais">
        <S.MetricCard $accent="#d9ed61">
          <span>{currentStats.percentage}%</span>
          <div>
            <strong>Média de conclusão</strong>
            <small>Taxa média no período</small>
          </div>
        </S.MetricCard>
        <S.MetricCard $accent="#cfe4d2">
          <span>{currentStats.completed}</span>
          <div>
            <strong>Conclusões</strong>
            <small>Total no período</small>
          </div>
        </S.MetricCard>
        <S.MetricCard $accent="#f3dfbd">
          <span>{currentStats.averagePerWeek}</span>
          <div>
            <strong>Por semana</strong>
            <small>Média de conclusões</small>
          </div>
        </S.MetricCard>
        <S.MetricCard $accent="#e3dff8">
          <span>
            {hasPreviousComparison
              ? `${comparison > 0 ? '+' : ''}${comparison}%`
              : 'Sem dados'}
          </span>
          <div>
            <strong>Comparação</strong>
            <small>Período anterior</small>
          </div>
        </S.MetricCard>
      </S.Metrics>

      <S.Grid>
        <S.ChartCard>
          <S.CardHeading>
            <div>
              <h2>Frequência semanal</h2>
              <span>Conclusões por dia da semana</span>
            </div>
          </S.CardHeading>
          {currentStats.completed > 0 ? (
            <>
              <S.FrequencyChart>
                {weekdayFrequency.map(({ label, count }) => (
                  <S.FrequencyColumn key={label}>
                    <strong>{count}</strong>
                    <S.FrequencyBar
                      $height={(count / maximumFrequency) * 150}
                      $highlight={count === maximumCount}
                    />
                    <span>{label}</span>
                  </S.FrequencyColumn>
                ))}
              </S.FrequencyChart>
              <S.Legend>
                <span>
                  <i />
                  Maior frequência: {maximumCount}
                  {minimumCount === maximumCount
                    ? ''
                    : ` · Menor frequência: ${minimumCount}`}
                </span>
              </S.Legend>
            </>
          ) : (
            <S.EmptyState>
              Ainda não há conclusões registradas neste período.
            </S.EmptyState>
          )}
        </S.ChartCard>

        <S.ChartCard>
          <S.CardHeading>
            <div>
              <h2>Evolução do desempenho</h2>
              <span>
                Percentual diário de {startLabel} a {endLabel}
              </span>
            </div>
          </S.CardHeading>
          {currentStats.opportunities > 0 ? (
            <>
              <S.EvolutionChart aria-label="Evolução percentual diária">
                {evolution.map(({ dateKey, percentage }) => (
                  <S.EvolutionBar
                    key={dateKey}
                    $height={(percentage / 100) * 165}
                    $today={dateKey === todayKey}
                    title={`${parseDateKey(dateKey).toLocaleDateString(
                      'pt-BR'
                    )}: ${percentage}%`}
                  />
                ))}
              </S.EvolutionChart>
              <S.EvolutionLabels>
                <span>{startLabel}</span>
                <span>{endLabel}</span>
              </S.EvolutionLabels>
            </>
          ) : (
            <S.EmptyState>Não há hábitos previstos neste período.</S.EmptyState>
          )}
        </S.ChartCard>

        <S.HabitPerformanceCard>
          <S.CardHeading>
            <div>
              <h2>Desempenho por hábito</h2>
              <span>
                Ordenado pelo maior percentual de conclusão no período
              </span>
            </div>
          </S.CardHeading>
          {habitPerformance.length > 0 ? (
            <S.HabitPerformanceList>
              {habitPerformance.map(({ habit, stats }) => (
                <S.HabitPerformanceRow key={habit.id}>
                  <strong>{habit.name}</strong>
                  <S.HabitProgress>
                    <S.HabitProgressValue
                      $percentage={stats.percentage}
                      $color={habit.color}
                    />
                  </S.HabitProgress>
                  <S.HabitValue>
                    {stats.completed} · {stats.percentage}%
                  </S.HabitValue>
                </S.HabitPerformanceRow>
              ))}
            </S.HabitPerformanceList>
          ) : (
            <S.EmptyState>
              Nenhum hábito ativo possui dados neste período.
            </S.EmptyState>
          )}
        </S.HabitPerformanceCard>
      </S.Grid>
    </S.Page>
  )
}

export default Estatisticas
