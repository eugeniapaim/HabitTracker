import { useMemo } from 'react'
import { Habit } from '../../models/Habit'
import { useAppSelector } from '../../store/hooks'
import {
  calculateBestStreak,
  calculateCurrentStreak,
  getLocalDateKey,
  getScheduledDates,
  parseDateKey
} from '../../store/streaks'
import { getDailyCompletionStats } from '../../store/dashboardMetrics'
import * as S from './styles'

const Sequencias = () => {
  const habits = useAppSelector((state) => state.habits)
  const completions = useAppSelector((state) => state.completions)
  const supabaseData = useAppSelector((state) => state.supabaseData)
  const todayKey = getLocalDateKey()
  const today = useMemo(() => parseDateKey(todayKey), [todayKey])
  const activeHabits = useMemo(
    () => habits.filter(({ status }) => status === 'active'),
    [habits]
  )
  const streakHabits = useMemo(
    () =>
      activeHabits.map((habit) => ({
        habit,
        current: calculateCurrentStreak(habit, completions, today),
        best: calculateBestStreak(habit, completions, today)
      })),
    [activeHabits, completions, today]
  )
  const currentSequence = streakHabits.reduce(
    (highest, item) => Math.max(highest, item.current),
    0
  )
  const bestSequence = streakHabits.reduce(
    (highest, item) => Math.max(highest, item.best),
    0
  )
  const totalCompletionDays = useMemo(() => {
    const activeIds = new Set(activeHabits.map(({ id }) => id))
    return new Set(
      completions
        .filter(({ habitId }) => activeIds.has(habitId))
        .map(({ date }) => date)
    ).size
  }, [activeHabits, completions])
  const evolutionPercentage =
    bestSequence === 0 ? 0 : Math.round((currentSequence / bestSequence) * 100)

  const timeline = useMemo(
    () =>
      Array.from({ length: 14 }, (_, index) => {
        const date = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate() - (13 - index)
        )
        const stats = getDailyCompletionStats(habits, completions, date)
        const state =
          stats.opportunities === 0
            ? 'missed'
            : stats.completed >= stats.opportunities
            ? 'complete'
            : 'partial'
        return { date, state, stats }
      }),
    [completions, habits, today]
  )

  const records = streakHabits
    .slice()
    .sort(
      (left, right) =>
        right.best - left.best ||
        right.current - left.current ||
        left.habit.name.localeCompare(right.habit.name, 'pt-BR')
    )
    .slice(0, 3)

  const consistencyHabits = streakHabits
    .map(({ habit, current, best }) => {
      const periodStart = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - 29
      )
      const periodDates = new Set(
        getScheduledDates(habit, today)
          .filter((date) => date >= periodStart)
          .map(getLocalDateKey)
      )
      const completedInPeriod = completions.filter(
        ({ habitId, date }) => habitId === habit.id && periodDates.has(date)
      ).length
      return { habit, current, best, completedInPeriod }
    })
    .sort(
      (left, right) =>
        right.current - left.current ||
        right.best - left.best ||
        left.habit.name.localeCompare(right.habit.name, 'pt-BR')
    )

  if (supabaseData.loading) {
    return <S.StatusMessage>Carregando sequências...</S.StatusMessage>
  }

  if (supabaseData.error) {
    return (
      <S.StatusMessage data-error="true" role="alert">
        Não foi possível carregar as sequências: {supabaseData.error}
      </S.StatusMessage>
    )
  }

  const renderHabit = ({
    habit,
    current,
    best,
    completedInPeriod
  }: {
    habit: Habit
    current: number
    best: number
    completedInPeriod: number
  }) => (
    <S.HabitRow key={habit.id}>
      <S.HabitName $color={habit.color}>
        <i />
        <div>
          <strong>{habit.name}</strong>
          <span>{completedInPeriod} conclusões nos últimos 30 dias</span>
        </div>
      </S.HabitName>
      <S.StreakValue>
        <strong>{current}</strong>
        <span>Atual</span>
      </S.StreakValue>
      <S.StreakValue>
        <strong>{best}</strong>
        <span>Recorde</span>
      </S.StreakValue>
    </S.HabitRow>
  )

  return (
    <S.Page>
      <S.Header>
        <h1>Sequências</h1>
        <p>
          Acompanhe sua consistência, suas melhores sequências e sua evolução.
        </p>
      </S.Header>

      <S.Metrics aria-label="Indicadores de sequências">
        <S.MetricCard $accent="#d9ed61">
          <span>{currentSequence}</span>
          <div>
            <strong>Sequência atual</strong>
            <small>Maior sequência ativa</small>
          </div>
        </S.MetricCard>
        <S.MetricCard $accent="#cfe4d2">
          <span>{bestSequence}</span>
          <div>
            <strong>Melhor sequência</strong>
            <small>Recorde histórico</small>
          </div>
        </S.MetricCard>
        <S.MetricCard $accent="#f3dfbd">
          <span>{totalCompletionDays}</span>
          <div>
            <strong>Dias concluídos</strong>
            <small>Datas com conclusões</small>
          </div>
        </S.MetricCard>
        <S.MetricCard $accent="#e3dff8">
          <span>{evolutionPercentage}%</span>
          <div>
            <strong>Evolução atual</strong>
            <small>Da sequência atual ao recorde</small>
          </div>
        </S.MetricCard>
      </S.Metrics>

      <S.Grid>
        <S.CardPanel>
          <S.CardHeading>
            <div>
              <h2>Últimos 14 dias</h2>
              <span>Conclusões previstas e interrupções</span>
            </div>
            <strong>Hoje: {todayKey}</strong>
          </S.CardHeading>
          {activeHabits.length > 0 ? (
            <>
              <S.Timeline>
                {timeline.map(({ date, state, stats }) => (
                  <S.TimelineDay
                    key={getLocalDateKey(date)}
                    $state={state}
                    title={`${date.toLocaleDateString('pt-BR')}: ${
                      stats.completed
                    } de ${stats.opportunities} concluídos`}
                  >
                    <i />
                    <strong>{date.getDate()}</strong>
                    <span>
                      {date.toLocaleDateString('pt-BR', { weekday: 'short' })}
                    </span>
                  </S.TimelineDay>
                ))}
              </S.Timeline>
              <S.Legend>
                <span>
                  <i className="complete" />
                  Todas concluídas
                </span>
                <span>
                  <i className="partial" />
                  Conclusão parcial
                </span>
                <span>
                  <i className="missed" />
                  Sem conclusão ou sem previsão
                </span>
              </S.Legend>
            </>
          ) : (
            <S.EmptyState>
              Cadastre hábitos ativos para acompanhar sequências.
            </S.EmptyState>
          )}
        </S.CardPanel>

        <S.CardPanel>
          <S.CardHeading>
            <div>
              <h2>Evolução da sequência atual</h2>
              <span>Progresso em relação ao melhor resultado</span>
            </div>
          </S.CardHeading>
          <S.Evolution>
            <strong>{currentSequence}</strong>
            <S.EvolutionBar>
              <S.EvolutionValue $percentage={evolutionPercentage} />
            </S.EvolutionBar>
            <strong>{bestSequence}</strong>
          </S.Evolution>
          <S.EmptyState>
            {bestSequence === 0
              ? 'Conclua hábitos programados para iniciar uma sequência.'
              : `${currentSequence} dias atuais de ${bestSequence} dias no recorde.`}
          </S.EmptyState>
        </S.CardPanel>

        <S.RecordsCard>
          <S.CardHeading>
            <div>
              <h2>Recordes pessoais</h2>
              <span>Hábitos com as maiores sequências históricas</span>
            </div>
          </S.CardHeading>
          {records.length > 0 ? (
            <S.RecordList>
              {records.map(({ habit, best, current }) => (
                <S.RecordItem key={habit.id} $color={habit.color}>
                  <i />
                  <strong>{habit.name}</strong>
                  <span>
                    Recorde: {best} dias · Atual: {current} dias
                  </span>
                </S.RecordItem>
              ))}
            </S.RecordList>
          ) : (
            <S.EmptyState>Nenhum hábito ativo possui recordes.</S.EmptyState>
          )}
        </S.RecordsCard>

        <S.CardPanel>
          <S.CardHeading>
            <div>
              <h2>Desempenho individual</h2>
              <span>Sequência atual e melhor sequência por hábito</span>
            </div>
          </S.CardHeading>
          {consistencyHabits.length > 0 ? (
            <S.HabitList>{consistencyHabits.map(renderHabit)}</S.HabitList>
          ) : (
            <S.EmptyState>Nenhum hábito ativo encontrado.</S.EmptyState>
          )}
        </S.CardPanel>
      </S.Grid>
    </S.Page>
  )
}

export default Sequencias
