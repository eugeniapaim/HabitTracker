import '@testing-library/jest-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { demoHabits } from '../../../store/demoData'
import { createAppStore } from '../../../store'
import { PersistedState, writePersistedState } from '../../../store/persistence'
import NovoHabito from '../../BotoesMenuUser/NovoHabito'
import TodosHabitos from './index'

const renderHabits = () => {
  const appStore = createAppStore(window.localStorage)
  render(
    <Provider store={appStore}>
      <NovoHabito />
      <TodosHabitos />
    </Provider>
  )
  return appStore
}

describe('habit CRUD interface', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('validates required name, creates a habit and persists it', () => {
    const appStore = renderHabits()
    fireEvent.click(screen.getByRole('button', { name: 'Novo hábito' }))
    fireEvent.click(screen.getByRole('button', { name: 'Salvar hábito' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Informe o nome do hábito.'
    )
    expect(appStore.getState().habits).toHaveLength(demoHabits.length)

    fireEvent.change(screen.getByLabelText('Nome do hábito *'), {
      target: { value: 'Meditar' }
    })
    fireEvent.click(screen.getByLabelText('Segunda'))
    fireEvent.click(screen.getByRole('button', { name: 'Salvar hábito' }))

    expect(screen.getByText('Meditar')).toBeInTheDocument()
    expect(appStore.getState().habits).toHaveLength(demoHabits.length + 1)
    expect(appStore.getState().habits.at(-1)).toMatchObject({
      name: 'Meditar',
      daysOfWeek: ['monday'],
      status: 'active'
    })
    expect(createAppStore(window.localStorage).getState().habits).toEqual(
      appStore.getState().habits
    )
  })

  it('edits the existing habit and archives and reactivates it', () => {
    const appStore = renderHabits()
    fireEvent.click(
      screen.getByRole('button', { name: 'Opções de Correr 2 km' })
    )
    fireEvent.click(screen.getByRole('button', { name: 'Editar Correr 2 km' }))
    expect(screen.getByLabelText('Nome do hábito *')).toHaveValue('Correr 2 km')
    fireEvent.change(screen.getByLabelText('Nome do hábito *'), {
      target: { value: 'Corrida leve' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    const editedHabit = appStore
      .getState()
      .habits.find(({ id }) => id === 'demo-running')
    expect(editedHabit).toMatchObject({
      id: 'demo-running',
      name: 'Corrida leve'
    })
    expect(appStore.getState().habits).toHaveLength(demoHabits.length)

    fireEvent.click(
      screen.getByRole('button', { name: 'Opções de Corrida leve' })
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'Arquivar Corrida leve' })
    )
    expect(screen.queryByText('Corrida leve')).not.toBeInTheDocument()
    expect(
      appStore.getState().habits.find(({ id }) => id === 'demo-running')
    ).toHaveProperty('status', 'archived')

    fireEvent.click(screen.getByRole('button', { name: 'Ver arquivados' }))
    expect(screen.getByText('Corrida leve')).toBeInTheDocument()
    fireEvent.click(
      screen.getByRole('button', { name: 'Opções de Corrida leve' })
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'Reativar Corrida leve' })
    )
    expect(screen.queryByText('Corrida leve')).not.toBeInTheDocument()
    expect(
      appStore.getState().habits.find(({ id }) => id === 'demo-running')
    ).toHaveProperty('status', 'active')
  })

  it('asks for confirmation before deleting and removes associated completions', () => {
    const savedState: PersistedState = {
      habits: demoHabits,
      completions: [
        {
          id: 'completion-running',
          habitId: 'demo-running',
          date: '2025-01-02'
        },
        {
          id: 'completion-italian',
          habitId: 'demo-italian',
          date: '2025-01-02'
        }
      ],
      filters: {},
      notifications: []
    }
    writePersistedState(savedState)
    const appStore = renderHabits()

    fireEvent.click(
      screen.getByRole('button', { name: 'Opções de Correr 2 km' })
    )
    fireEvent.click(screen.getByRole('button', { name: 'Excluir Correr 2 km' }))
    expect(
      screen.getByRole('heading', { name: 'Excluir hábito?' })
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Correr 2 km.*não poderá ser desfeita/)
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(appStore.getState().habits).toHaveLength(demoHabits.length)

    fireEvent.click(
      screen.getByRole('button', { name: 'Opções de Correr 2 km' })
    )
    fireEvent.click(screen.getByRole('button', { name: 'Excluir Correr 2 km' }))
    fireEvent.click(
      screen.getByRole('button', { name: 'Confirmar exclusão de Correr 2 km' })
    )
    expect(screen.queryByText('Correr 2 km')).not.toBeInTheDocument()
    expect(appStore.getState().habits).toHaveLength(demoHabits.length - 1)
    expect(appStore.getState().completions).toEqual([savedState.completions[1]])
  })
})
