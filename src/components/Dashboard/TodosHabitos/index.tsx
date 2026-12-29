import {
  MouseEvent as ReactMouseEvent,
  useEffect,
  useRef,
  useState
} from 'react'
import { createPortal } from 'react-dom'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import {
  setHabitFilter,
  setHabitSort
} from '../../../store/slices/filtersSlice'
import { selectVisibleHabits } from '../../../store/habitSelectors'
import {
  calculateBestStreak,
  calculateCurrentStreak,
  getLocalDateKey,
  parseDateKey
} from '../../../store/streaks'
import { Habit } from '../../../models/Habit'
import { CompletionDate } from '../../../models/HabitCompletion'
import { Weekday } from '../../../models/Weekday'
import HabitForm from '../../HabitForm'
import * as S from './styles'
import {
  deleteHabitSupabase,
  setHabitArchivedSupabase,
  toggleCompletionSupabase,
  savePreferencesSupabase
} from '../../../store/supabaseWritesSlice'

const HABITS_PER_PAGE = 5

const weekdayLabels: Record<Weekday, string> = {
  monday: 'Seg',
  tuesday: 'Ter',
  wednesday: 'Qua',
  thursday: 'Qui',
  friday: 'Sex',
  saturday: 'Sáb',
  sunday: 'Dom'
}

const getSchedule = (daysOfWeek: Weekday[]) =>
  daysOfWeek.length
    ? `${daysOfWeek.map((day) => weekdayLabels[day]).join(', ')} · ${
        daysOfWeek.length
      }x por semana`
    : 'Sem dias definidos'

interface TodosHabitosProps {
  selectedDate?: CompletionDate | null
  hideHeading?: boolean
  hideControls?: boolean
}

const TodosHabitos = ({
  selectedDate,
  hideHeading = false,
  hideControls = false
}: TodosHabitosProps) => {
  const dispatch = useAppDispatch()
  const habits = useAppSelector((state) => state.habits)
  const completions = useAppSelector((state) => state.completions)
  const habitFilter = useAppSelector(
    (state) => state.filters.habitFilter ?? 'active'
  )
  const habitSort = useAppSelector(
    (state) => state.filters.habitSort ?? 'createdAt'
  )
  const searchQuery = useAppSelector((state) => state.filters.searchQuery ?? '')
  const weekdayFilter = useAppSelector(
    (state) => state.filters.weekdayFilter ?? 'all'
  )
  const todayKey = getLocalDateKey()
  const viewedDate = selectedDate ?? todayKey
  const isPastDate = viewedDate < todayKey
  const isFutureDate = viewedDate > todayKey
  const isHistoricalDate = isPastDate
  const dateLabel = new Date(`${viewedDate}T00:00:00`).toLocaleDateString(
    'pt-BR',
    { day: 'numeric', month: 'long', year: 'numeric' }
  )
  const [habitToEdit, setHabitToEdit] = useState<Habit | undefined>()
  const [habitToDelete, setHabitToDelete] = useState<Habit | undefined>()
  const [openHabitMenuId, setOpenHabitMenuId] = useState<string>()
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 })
  const [currentPage, setCurrentPage] = useState(1)
  const previousHabitIds = useRef(new Set(habits.map(({ id }) => id)))
  const visibleHabits = useAppSelector((state) =>
    isFutureDate ? [] : selectVisibleHabits(state, viewedDate, isHistoricalDate)
  )
  const totalPages = Math.ceil(visibleHabits.length / HABITS_PER_PAGE)
  const page = Math.min(currentPage, Math.max(totalPages, 1))
  const paginatedHabits = visibleHabits.slice(
    (page - 1) * HABITS_PER_PAGE,
    page * HABITS_PER_PAGE
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [habitFilter, habitSort, searchQuery, weekdayFilter, viewedDate])

  useEffect(() => {
    const addedHabit = habits.find(
      ({ id }) => !previousHabitIds.current.has(id)
    )
    previousHabitIds.current = new Set(habits.map(({ id }) => id))

    if (!addedHabit || isHistoricalDate) return

    const addedHabitIndex = visibleHabits.findIndex(
      ({ id }) => id === addedHabit.id
    )
    if (addedHabitIndex >= 0) {
      setCurrentPage(Math.floor(addedHabitIndex / HABITS_PER_PAGE) + 1)
    }
  }, [habits, isHistoricalDate, visibleHabits])

  useEffect(() => {
    if (!openHabitMenuId) return

    const closeMenu = (event: MouseEvent) => {
      const target = event.target
      if (target instanceof Element && !target.closest('[data-habit-menu]')) {
        setOpenHabitMenuId(undefined)
      }
    }
    const closeMenuWithEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenHabitMenuId(undefined)
    }
    const closeMenuOnViewportChange = () => setOpenHabitMenuId(undefined)

    document.addEventListener('mousedown', closeMenu)
    document.addEventListener('keydown', closeMenuWithEscape)
    window.addEventListener('resize', closeMenuOnViewportChange)
    window.addEventListener('scroll', closeMenuOnViewportChange, true)
    return () => {
      document.removeEventListener('mousedown', closeMenu)
      document.removeEventListener('keydown', closeMenuWithEscape)
      window.removeEventListener('resize', closeMenuOnViewportChange)
      window.removeEventListener('scroll', closeMenuOnViewportChange, true)
    }
  }, [openHabitMenuId])

  useEffect(() => {
    if (!habitToDelete) return

    const closeDialogWithEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setHabitToDelete(undefined)
    }

    document.addEventListener('keydown', closeDialogWithEscape)
    return () => document.removeEventListener('keydown', closeDialogWithEscape)
  }, [habitToDelete])

  return (
    <S.HabitsCard>
      {!hideHeading && (
        <S.CardHeading>
          <div>
            <h2>
              {isHistoricalDate
                ? 'Todos os hábitos'
                : habitFilter === 'archived'
                ? 'Hábitos arquivados'
                : 'Todos os hábitos'}
            </h2>
            <span>
              {isHistoricalDate
                ? `Hábitos de ${dateLabel}`
                : habitFilter === 'archived'
                ? 'Hábitos guardados podem ser reativados'
                : 'Seus hábitos ativos'}
            </span>
          </div>
        </S.CardHeading>
      )}
      {!isHistoricalDate && !hideControls && (
        <S.HabitControls>
          <label>
            <select
              aria-label="Filtrar hábitos"
              value={habitFilter}
              onChange={(event) => {
                const value = event.target.value as
                  | 'active'
                  | 'completed-today'
                  | 'pending-today'
                  | 'archived'
                dispatch(setHabitFilter(value))
                dispatch(
                  savePreferencesSupabase({
                    searchQuery,
                    habitFilter: value,
                    habitSort
                  })
                )
              }}
            >
              <option value="active">Todos os ativos</option>
              <option value="completed-today">Concluídos hoje</option>
              <option value="pending-today">Pendentes hoje</option>
              <option value="archived">Arquivados</option>
            </select>
          </label>
          <label>
            <select
              aria-label="Ordenar hábitos"
              value={habitSort}
              onChange={(event) => {
                const value = event.target.value as
                  | 'name'
                  | 'createdAt'
                  | 'streak'
                dispatch(setHabitSort(value))
                dispatch(
                  savePreferencesSupabase({
                    searchQuery,
                    habitFilter,
                    habitSort: value
                  })
                )
              }}
            >
              <option value="createdAt">Data de criação</option>
              <option value="name">Nome</option>
              <option value="streak">Sequência atual</option>
            </select>
          </label>
        </S.HabitControls>
      )}
      <S.HabitList>
        {paginatedHabits.map((habit) => (
          <S.Habit key={habit.id}>
            {habitFilter === 'archived' && !isHistoricalDate ? null : (
              <S.CompletionCheckbox
                type="checkbox"
                $color={habit.color}
                aria-label={`Marcar ${habit.name} como concluído ${
                  isHistoricalDate ? `em ${dateLabel}` : 'hoje'
                }`}
                checked={completions.some(
                  ({ habitId, date }) =>
                    habitId === habit.id && date === viewedDate
                )}
                onChange={() =>
                  dispatch(
                    toggleCompletionSupabase({
                      habitId: habit.id,
                      habitName: habit.name,
                      date: viewedDate,
                      completed: !completions.some(
                        ({ habitId, date }) =>
                          habitId === habit.id && date === viewedDate
                      )
                    })
                  )
                }
              />
            )}
            <S.HabitInfo>
              <strong>{habit.name}</strong>
              <span>{getSchedule(habit.daysOfWeek)}</span>
              <S.HabitStreak>
                {calculateCurrentStreak(
                  habit,
                  completions,
                  parseDateKey(viewedDate)
                )}{' '}
                dias · Recorde{' '}
                {calculateBestStreak(
                  habit,
                  completions,
                  parseDateKey(viewedDate)
                )}
              </S.HabitStreak>
            </S.HabitInfo>
            <S.HabitActions>
              <S.MenuWrapper data-habit-menu>
                <S.MenuTrigger
                  type="button"
                  aria-label={`Opções de ${habit.name}`}
                  aria-haspopup="menu"
                  aria-expanded={openHabitMenuId === habit.id}
                  onClick={(event: ReactMouseEvent<HTMLButtonElement>) => {
                    const rect = event.currentTarget.getBoundingClientRect()
                    const menuWidth = 116
                    const menuHeight = 116
                    const viewportPadding = 8
                    const left = Math.min(
                      Math.max(rect.right - menuWidth, viewportPadding),
                      window.innerWidth - menuWidth - viewportPadding
                    )
                    const hasSpaceBelow =
                      rect.bottom + menuHeight + viewportPadding <=
                      window.innerHeight
                    const top = hasSpaceBelow
                      ? rect.bottom + 6
                      : Math.max(viewportPadding, rect.top - menuHeight - 6)
                    setOpenHabitMenuId((openId) =>
                      openId === habit.id ? undefined : habit.id
                    )
                    setMenuPosition({ top, left })
                  }}
                >
                  ⋮
                </S.MenuTrigger>
                {openHabitMenuId === habit.id &&
                  createPortal(
                    <S.HabitMenu
                      role="menu"
                      data-habit-menu
                      $top={menuPosition.top}
                      $left={menuPosition.left}
                    >
                      <button
                        type="button"
                        aria-label={`Editar ${habit.name}`}
                        onClick={() => {
                          setHabitToEdit(habit)
                          setOpenHabitMenuId(undefined)
                        }}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        aria-label={`${
                          habit.status === 'archived' ? 'Reativar' : 'Arquivar'
                        } ${habit.name}`}
                        onClick={async () => {
                          try {
                            await dispatch(
                              setHabitArchivedSupabase({
                                habitId: habit.id,
                                archived: habit.status !== 'archived'
                              })
                            ).unwrap()
                            setOpenHabitMenuId(undefined)
                          } catch {
                            setOpenHabitMenuId(undefined)
                          }
                        }}
                      >
                        {habit.status === 'archived' ? 'Reativar' : 'Arquivar'}
                      </button>
                      <S.DeleteMenuItem
                        type="button"
                        aria-label={`Excluir ${habit.name}`}
                        onClick={() => {
                          setOpenHabitMenuId(undefined)
                          setHabitToDelete(habit)
                        }}
                      >
                        Excluir
                      </S.DeleteMenuItem>
                    </S.HabitMenu>,
                    document.body
                  )}
              </S.MenuWrapper>
            </S.HabitActions>
          </S.Habit>
        ))}
        {visibleHabits.length === 0 && (
          <S.EmptyState>
            {searchQuery.trim()
              ? 'Nenhum hábito encontrado para a pesquisa.'
              : isHistoricalDate
              ? 'Nenhum hábito programado para esta data.'
              : 'Nenhum hábito nesta lista.'}
          </S.EmptyState>
        )}
      </S.HabitList>
      {totalPages > 1 && (
        <S.Pagination aria-label="Paginação dos hábitos">
          <button
            type="button"
            aria-label="Página anterior"
            disabled={page === 1}
            onClick={() => setCurrentPage(page - 1)}
          >
            Anterior
          </button>
          <span aria-live="polite">
            Página {page} de {totalPages}
          </span>
          <button
            type="button"
            aria-label="Próxima página"
            disabled={page === totalPages}
            onClick={() => setCurrentPage(page + 1)}
          >
            Próxima
          </button>
        </S.Pagination>
      )}
      {habitToEdit && (
        <HabitForm
          habit={habitToEdit}
          onClose={() => setHabitToEdit(undefined)}
        />
      )}
      {habitToDelete &&
        createPortal(
          <S.ConfirmOverlay
            onMouseDown={(event: ReactMouseEvent<HTMLDivElement>) => {
              if (event.target === event.currentTarget) {
                setHabitToDelete(undefined)
              }
            }}
          >
            <S.ConfirmDialog
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-habit-title"
              aria-describedby="delete-habit-description"
            >
              <S.ConfirmIcon aria-hidden="true">!</S.ConfirmIcon>
              <h2 id="delete-habit-title">Excluir hábito?</h2>
              <p id="delete-habit-description">
                Tem certeza que deseja excluir &quot;{habitToDelete.name}&quot;?
                Esta ação não poderá ser desfeita.
              </p>
              <S.ConfirmActions>
                <button
                  type="button"
                  onClick={() => setHabitToDelete(undefined)}
                >
                  Cancelar
                </button>
                <S.DangerButton
                  type="button"
                  aria-label={`Confirmar exclusão de ${habitToDelete.name}`}
                  onClick={async () => {
                    try {
                      await dispatch(
                        deleteHabitSupabase(habitToDelete.id)
                      ).unwrap()
                      setHabitToDelete(undefined)
                    } catch {
                      // Keep the dialog open so the database error can be handled.
                    }
                  }}
                >
                  Excluir hábito
                </S.DangerButton>
              </S.ConfirmActions>
            </S.ConfirmDialog>
          </S.ConfirmOverlay>,
          document.body
        )}
    </S.HabitsCard>
  )
}

export default TodosHabitos
