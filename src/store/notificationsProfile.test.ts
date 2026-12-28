import completionsReducer, {
  toggleHabitCompletion
} from './slices/completionsSlice'
import notificationsReducer, {
  markNotificationRead,
  markNotificationsRead
} from './slices/notificationsSlice'
import profileReducer, { setUserName } from './slices/profileSlice'

describe('notifications and profile', () => {
  it('creates only real completion notifications and supports read state', () => {
    const completions = completionsReducer(
      [],
      toggleHabitCompletion({
        habitId: 'habit-1',
        habitName: 'Estudar',
        date: '2026-12-28',
        eventId: 'completion-event-1',
        completed: true
      })
    )
    expect(completions).toHaveLength(1)

    const notifications = notificationsReducer(
      { items: [], readIds: [] },
      toggleHabitCompletion({
        habitId: 'habit-1',
        habitName: 'Estudar',
        date: '2026-12-28',
        eventId: 'completion-event-1',
        completed: true
      })
    )
    expect(notifications.items).toHaveLength(1)
    expect(notifications.items[0]).toMatchObject({
      habitId: 'habit-1',
      habitName: 'Estudar',
      type: 'completion',
      read: false
    })

    const read = notificationsReducer(
      notifications,
      markNotificationRead('completion-event-1')
    )
    expect(read.items[0].read).toBe(true)
    expect(read.readIds).toContain('completion-event-1')

    const marked = notificationsReducer(
      read,
      markNotificationsRead(['pending-habit-1-2026-12-28'])
    )
    expect(marked.readIds).toContain('pending-habit-1-2026-12-28')
  })

  it('does not create a notification when a completion is removed', () => {
    const notifications = notificationsReducer(
      { items: [], readIds: [] },
      toggleHabitCompletion({
        habitId: 'habit-1',
        habitName: 'Estudar',
        date: '2026-12-28',
        eventId: 'completion-event-1',
        completed: false
      })
    )
    expect(notifications.items).toEqual([])
  })

  it('updates and normalizes the profile name', () => {
    expect(
      profileReducer({ name: 'Rafael' }, setUserName('  Maria  '))
    ).toEqual({ name: 'Maria' })
    expect(profileReducer({ name: 'Rafael' }, setUserName('   '))).toEqual({
      name: 'Rafael'
    })
  })
})
