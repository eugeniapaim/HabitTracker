import { MouseEvent as ReactMouseEvent, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import {
  archiveHabit,
  deleteHabit,
  reactivateHabit
} from '../../../store/slices/habitsSlice'
import { toggleHabitCompletion } from '../../../store/slices/completionsSlice'
import {
  calculateBestStreak,
  calculateCurrentStreak,
  getLocalDateKey,
  parseDateKey
} from '../../../store/streaks'
import { Habit } from '../../../models/Habit'
import { CompletionDate } from '../../../models/HabitCompletion'
import { Weekday } from '../../../models/Weekday'
import { getHabitsScheduledForDate } from '../../../store/dashboardMetrics'
import HabitForm from '../../HabitForm'
import * as S from './styles'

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
}

const TodosHabitos = ({ selectedDate }: TodosHabitosProps) => {
  const dispatch = useAppDispatch()
  const habits = useAppSelector((state) => state.habits)
  const completions = useAppSelector((state) => state.completions)
  const todayKey = getLocalDateKey()
  const viewedDate = selectedDate ?? todayKey
  const isHistoricalDate = viewedDate !== todayKey
  const dateLabel = new Date(`${viewedDate}T00:00:00`).toLocaleDateString(
    'pt-BR',
    { day: 'numeric', month: 'long', year: 'numeric' }
  )
  const [showArchived, setShowArchived] = useState(false)
  const [habitToEdit, setHabitToEdit] = useState<Habit | undefined>()
  const [habitToDelete, setHabitToDelete] = useState<Habit | undefined>()
  const [openHabitMenuId, setOpenHabitMenuId] = useState<string>()
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 })
  const scheduledHabitIds = new Set(
    isHistoricalDate
      ? getHabitsScheduledForDate(habits, parseDateKey(viewedDate), true).map(
          ({ id }) => id
        )
      : []
  )
  const completedHabitIds = new Set(
    completions
      .filter(({ date }) => date === viewedDate)
      .map(({ habitId }) => habitId)
  )
  const visibleHabits = isHistoricalDate
    ? habits.filter(
        ({ id, createdAt }) =>
          createdAt.slice(0, 10) <= viewedDate &&
          (scheduledHabitIds.has(id) || completedHabitIds.has(id))
      )
    : habits.filter(({ status }) =>
        showArchived ? status === 'archived' : status === 'active'
      )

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
      <S.CardHeading>
        <div>
          <h2>
            {isHistoricalDate
              ? 'Todos os hábitos'
              : showArchived
              ? 'Hábitos arquivados'
              : 'Todos os hábitos'}
          </h2>
          <span>
            {isHistoricalDate
              ? `Hábitos de ${dateLabel}`
              : showArchived
              ? 'Hábitos guardados podem ser reativados'
              : 'Seus hábitos ativos'}
          </span>
        </div>
        {!isHistoricalDate && (
          <S.ArchiveToggle
            type="button"
            onClick={() => setShowArchived((showing) => !showing)}
          >
            {showArchived ? 'Ver ativos' : 'Ver arquivados'}
          </S.ArchiveToggle>
        )}
      </S.CardHeading>
      <S.HabitList>
        {visibleHabits.map((habit) => (
          <S.Habit key={habit.id}>
            {showArchived && !isHistoricalDate ? null : (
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
                    toggleHabitCompletion({
                      habitId: habit.id,
                      date: viewedDate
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
                          showArchived ? 'Reativar' : 'Arquivar'
                        } ${habit.name}`}
                        onClick={() => {
                          dispatch(
                            showArchived
                              ? reactivateHabit(habit.id)
                              : archiveHabit(habit.id)
                          )
                          setOpenHabitMenuId(undefined)
                        }}
                      >
                        {showArchived ? 'Reativar' : 'Arquivar'}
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
            {isHistoricalDate
              ? 'Nenhum hábito programado para esta data.'
              : 'Nenhum hábito nesta lista.'}
          </S.EmptyState>
        )}
      </S.HabitList>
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
                  onClick={() => {
                    dispatch(deleteHabit(habitToDelete.id))
                    setHabitToDelete(undefined)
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
