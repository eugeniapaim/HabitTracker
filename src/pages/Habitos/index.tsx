import { ChangeEvent, useEffect, useRef } from 'react'
import NovoHabito from '../../components/BotoesMenuUser/NovoHabito'
import TodosHabitos from '../../components/Dashboard/TodosHabitos'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { getHabitsScheduledForDate } from '../../store/dashboardMetrics'
import { getLocalDateKey, parseDateKey } from '../../store/streaks'
import {
  HabitFilter,
  HabitSort,
  setHabitFilter,
  setHabitSort,
  setSearchQuery,
  setWeekdayFilter,
  WeekdayFilter
} from '../../store/slices/filtersSlice'
import { savePreferencesSupabase } from '../../store/supabaseWritesSlice'
import * as S from './styles'

const weekdayLabels: { value: WeekdayFilter; label: string }[] = [
  { value: 'all', label: 'Todos os dias' },
  { value: 'monday', label: 'Segunda-feira' },
  { value: 'tuesday', label: 'Terça-feira' },
  { value: 'wednesday', label: 'Quarta-feira' },
  { value: 'thursday', label: 'Quinta-feira' },
  { value: 'friday', label: 'Sexta-feira' },
  { value: 'saturday', label: 'Sábado' },
  { value: 'sunday', label: 'Domingo' }
]

const Habitos = () => {
  const dispatch = useAppDispatch()
  const habits = useAppSelector((state) => state.habits)
  const completions = useAppSelector((state) => state.completions)
  const supabaseData = useAppSelector((state) => state.supabaseData)
  const searchQuery = useAppSelector((state) => state.filters.searchQuery ?? '')
  const habitFilter = useAppSelector(
    (state) => state.filters.habitFilter ?? 'active'
  )
  const habitSort = useAppSelector(
    (state) => state.filters.habitSort ?? 'createdAt'
  )
  const weekdayFilter = useAppSelector(
    (state) => state.filters.weekdayFilter ?? 'all'
  )
  const debounceRef = useRef<number>()
  const todayKey = getLocalDateKey()
  const today = parseDateKey(todayKey)
  const scheduledHabits = getHabitsScheduledForDate(habits, today)
  const completedIds = new Set(
    completions
      .filter(({ date }) => date === todayKey)
      .map(({ habitId }) => habitId)
  )
  const completedToday = scheduledHabits.filter(({ id }) =>
    completedIds.has(id)
  ).length
  const activeHabits = habits.filter(({ status }) => status === 'active').length
  const archivedHabits = habits.filter(
    ({ status }) => status === 'archived'
  ).length
  const pendingToday = scheduledHabits.length - completedToday

  useEffect(
    () => () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current)
    },
    []
  )

  useEffect(() => {
    if (habitFilter === 'completed-today' || habitFilter === 'pending-today') {
      dispatch(setHabitFilter('all'))
    }
  }, [dispatch, habitFilter])

  const persistPreferences = (
    nextSearch: string = searchQuery,
    nextFilter: HabitFilter = habitFilter,
    nextSort: HabitSort = habitSort
  ) => {
    dispatch(
      savePreferencesSupabase({
        searchQuery: nextSearch,
        habitFilter: nextFilter,
        habitSort: nextSort
      })
    )
  }

  const handleSearch = (value: string) => {
    dispatch(setSearchQuery(value))
    if (debounceRef.current) window.clearTimeout(debounceRef.current)
    debounceRef.current = window.setTimeout(
      () => persistPreferences(value),
      400
    )
  }

  if (supabaseData.loading) {
    return <S.StatusMessage>Carregando seus hábitos...</S.StatusMessage>
  }

  if (supabaseData.error) {
    return (
      <S.StatusMessage data-error="true" role="alert">
        Não foi possível carregar seus hábitos: {supabaseData.error}
      </S.StatusMessage>
    )
  }

  return (
    <S.Page>
      <S.Header>
        <div>
          <h1>Meus Hábitos</h1>
          <p>
            Acompanhe, organize e gerencie todos os seus hábitos em um só lugar.
          </p>
        </div>
        <NovoHabito label="Novo Hábito" />
      </S.Header>

      <S.Metrics aria-label="Indicadores dos hábitos">
        <S.MetricCard $accent="#d9ed61">
          <span>{activeHabits}</span>
          <div>
            <strong>Ativos</strong>
            <small>Total de hábitos ativos</small>
          </div>
        </S.MetricCard>
        <S.MetricCard $accent="#cfe4d2">
          <span>{completedToday}</span>
          <div>
            <strong>Concluídos</strong>
            <small>Concluídos hoje</small>
          </div>
        </S.MetricCard>
        <S.MetricCard $accent="#f3dfbd">
          <span>{pendingToday}</span>
          <div>
            <strong>Pendentes</strong>
            <small>Pendentes hoje</small>
          </div>
        </S.MetricCard>
        <S.MetricCard $accent="#e3dff8">
          <span>{archivedHabits}</span>
          <div>
            <strong>Arquivados</strong>
            <small>Total arquivado</small>
          </div>
        </S.MetricCard>
      </S.Metrics>

      <S.Controls aria-label="Filtros dos hábitos">
        <label>
          Pesquisar por nome
          <input
            type="search"
            aria-label="Pesquisar hábitos"
            placeholder="Pesquisar hábitos..."
            value={searchQuery}
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              handleSearch(event.target.value)
            }
          />
        </label>
        <label>
          Status
          <select
            aria-label="Filtrar hábitos por status"
            value={habitFilter}
            onChange={(event) => {
              const value = event.target.value as HabitFilter
              dispatch(setHabitFilter(value))
              persistPreferences(searchQuery, value)
            }}
          >
            <option value="all">Todos</option>
            <option value="active">Ativos</option>
            <option value="archived">Arquivados</option>
          </select>
        </label>
        <label>
          Dia da semana
          <select
            aria-label="Filtrar hábitos por dia da semana"
            value={weekdayFilter}
            onChange={(event) =>
              dispatch(setWeekdayFilter(event.target.value as WeekdayFilter))
            }
          >
            {weekdayLabels.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Ordenar por
          <select
            aria-label="Ordenar hábitos"
            value={habitSort}
            onChange={(event) => {
              const value = event.target.value as HabitSort
              dispatch(setHabitSort(value))
              persistPreferences(searchQuery, habitFilter, value)
            }}
          >
            <option value="name">Nome</option>
            <option value="createdAt">Data de criação</option>
            <option value="streak">Progresso</option>
          </select>
        </label>
      </S.Controls>

      <S.ListCard>
        <S.ListHeading>
          <h2>Lista de hábitos</h2>
          <span>
            {activeHabits + archivedHabits}{' '}
            {activeHabits + archivedHabits === 1 ? 'hábito' : 'hábitos'} no
            total
          </span>
        </S.ListHeading>
        <TodosHabitos hideHeading hideControls />
      </S.ListCard>
    </S.Page>
  )
}

export default Habitos
