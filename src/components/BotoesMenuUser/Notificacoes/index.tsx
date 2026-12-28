import { useEffect, useRef, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import {
  markNotificationReadSupabase,
  markNotificationsReadSupabase
} from '../../../store/supabaseWritesSlice'
import { getLocalDateKey, parseDateKey } from '../../../store/streaks'
import { Weekday } from '../../../models/Weekday'
import * as S from './styles'

const BotaoNotificacao = () => {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const dispatch = useAppDispatch()
  const habits = useAppSelector((state) => state.habits)
  const completions = useAppSelector((state) => state.completions)
  const notifications = useAppSelector((state) => state.notifications)

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const today = new Date()
  const todayKey = getLocalDateKey(today)
  const weekdayNames: Weekday[] = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday'
  ]
  const todayWeekday = weekdayNames[today.getDay()]

  const pending = habits
    .filter((habit) => {
      if (habit.status !== 'active') return false
      if (!habit.daysOfWeek.includes(todayWeekday)) return false
      const createdDate = parseDateKey(habit.createdAt.slice(0, 10))
      if (createdDate > today) return false
      return !completions.some(
        (completion) =>
          completion.habitId === habit.id && completion.date === todayKey
      )
    })
    .map((habit) => ({
      id: `pending-${habit.id}-${todayKey}`,
      habitId: habit.id,
      habitName: habit.name,
      date: todayKey
    }))

  const unreadCount =
    pending.filter(({ id }) => !notifications.readIds.includes(id)).length +
    notifications.items.filter((item) => !item.read).length

  const markAllRead = () => {
    dispatch(
      markNotificationsReadSupabase([
        ...pending.map(({ id }) => id),
        ...notifications.items.map(({ id }) => id)
      ])
    )
  }

  return (
    <S.Container ref={rootRef}>
      <S.Botao
        type="button"
        aria-label="Notificações"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {unreadCount > 0 && <S.Badge>{unreadCount}</S.Badge>}
      </S.Botao>

      {open && (
        <S.Panel role="dialog" aria-label="Painel de notificações">
          <S.ScrollArea>
            <S.PanelHeader>
              <strong>Notificações</strong>
              {unreadCount > 0 && (
                <S.MarkAll type="button" onClick={markAllRead}>
                  Marcar todas como lidas
                </S.MarkAll>
              )}
            </S.PanelHeader>

            <S.SectionTitle>Hábitos pendentes hoje</S.SectionTitle>
            {pending.length === 0 ? (
              <S.Empty>Todos os hábitos de hoje foram concluídos.</S.Empty>
            ) : (
              pending.map((item) => {
                const isUnread = !notifications.readIds.includes(item.id)
                return (
                  <S.Item
                    key={item.id}
                    $unread={isUnread}
                    onClick={() =>
                      dispatch(markNotificationReadSupabase(item.id))
                    }
                  >
                    <span>{item.habitName}</span>
                    <small>Conclua o hábito hoje</small>
                  </S.Item>
                )
              })
            )}

            <S.SectionTitle>Histórico</S.SectionTitle>
            {notifications.items.length === 0 ? (
              <S.Empty>Nenhuma conclusão registrada ainda.</S.Empty>
            ) : (
              [...notifications.items]
                .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                .map((item) => (
                  <S.Item
                    key={item.id}
                    $unread={!item.read}
                    onClick={() =>
                      dispatch(markNotificationReadSupabase(item.id))
                    }
                  >
                    <span>{item.habitName}</span>
                    <small>
                      Concluído em{' '}
                      {parseDateKey(item.date).toLocaleDateString('pt-BR')}
                    </small>
                  </S.Item>
                ))
            )}
          </S.ScrollArea>
        </S.Panel>
      )}
    </S.Container>
  )
}

export default BotaoNotificacao
