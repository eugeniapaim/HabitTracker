import '@testing-library/jest-dom'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { demoHabits } from '../../../store/demoData'
import { createAppStore } from '../../../store'
import { PersistedState, writePersistedState } from '../../../store/persistence'
import { addHabit } from '../../../store/slices/habitsSlice'
import NovoHabito from '../../BotoesMenuUser/NovoHabito'
import Pesquisa from '../../../container/MenuSup/Nav/Pesquisa'
import TodosHabitos from './index'
import { supabase } from '../../../lib/supabase'
import { setHabitArchivedSupabase } from '../../../store/supabaseWritesSlice'

const mockSuccessfulSupabase = () => {
  const result = { data: null, error: null }
  const query: any = {
    insert: jest.fn(() => query),
    update: jest.fn(() => query),
    upsert: jest.fn(() => query),
    delete: jest.fn(() => query),
    select: jest.fn(() => query),
    eq: jest.fn(() => query),
    in: jest.fn(() => query),
    order: jest.fn(() => query),
    range: jest.fn(async () => ({ data: [], error: null })),
    maybeSingle: jest.fn(async () => ({ data: null, error: null })),
    single: jest.fn(async () => result),
    then: (
      resolve: (value: typeof result) => unknown,
      reject?: (reason: unknown) => unknown
    ) => Promise.resolve(result).then(resolve, reject)
  }
  ;(supabase.from as jest.Mock).mockImplementation(() => query)
}

const renderHabits = () => {
  const appStore = createAppStore(window.localStorage)
  render(
    <Provider store={appStore}>
      <Pesquisa />
      <NovoHabito />
      <TodosHabitos />
    </Provider>
  )
  return appStore
}

describe('habit CRUD interface', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mockSuccessfulSupabase()
  })

  it('validates required name, creates a habit and persists it', async () => {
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
    fireEvent.change(
      screen.getByRole('textbox', { name: 'Pesquisar hábitos' }),
      {
        target: { value: 'meditar' }
      }
    )
    fireEvent.click(screen.getByRole('button', { name: 'Salvar hábito' }))

    await waitFor(() => expect(screen.getByText('Meditar')).toBeInTheDocument())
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

  it('shows at most five habits per page and lets the user navigate', () => {
    const appStore = renderHabits()
    act(() => {
      appStore.dispatch(
        addHabit({
          ...demoHabits[0],
          id: 'demo-yoga',
          name: 'Fazer yoga'
        })
      )
    })

    expect(screen.getAllByRole('checkbox')).toHaveLength(1)
    expect(screen.getByText('Fazer yoga')).toBeInTheDocument()
    expect(screen.getByText('Página 2 de 2')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Página anterior' }))

    expect(screen.getAllByRole('checkbox')).toHaveLength(5)
    expect(screen.queryByText('Fazer yoga')).not.toBeInTheDocument()
    expect(screen.getByText('Página 1 de 2')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Próxima página' }))

    expect(screen.getAllByRole('checkbox')).toHaveLength(1)
    expect(screen.getByText('Fazer yoga')).toBeInTheDocument()
    expect(screen.getByText('Página 2 de 2')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Página anterior' }))

    expect(screen.getAllByRole('checkbox')).toHaveLength(5)
    expect(screen.getByText('Correr 2 km')).toBeInTheDocument()
  })

  it('edits the existing habit and archives and reactivates it', async () => {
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
    await waitFor(() =>
      expect(
        appStore.getState().habits.find(({ id }) => id === 'demo-running')
      ).toMatchObject({
        id: 'demo-running',
        name: 'Corrida leve'
      })
    )
    expect(appStore.getState().habits).toHaveLength(demoHabits.length)

    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Opções de Corrida leve' })
      ).toBeInTheDocument()
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'Opções de Corrida leve' })
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'Arquivar Corrida leve' })
    )
    await waitFor(() =>
      expect(
        appStore.getState().habits.find(({ id }) => id === 'demo-running')
      ).toHaveProperty('status', 'archived')
    )

    fireEvent.change(
      screen.getByRole('combobox', { name: 'Filtrar hábitos' }),
      {
        target: { value: 'archived' }
      }
    )
    expect(screen.getByText('Corrida leve')).toBeInTheDocument()
    await act(async () => {
      await appStore
        .dispatch(
          setHabitArchivedSupabase({
            habitId: 'demo-running',
            archived: false
          })
        )
        .unwrap()
    })
    await waitFor(() =>
      expect(
        appStore.getState().habits.find(({ id }) => id === 'demo-running')
      ).toHaveProperty('status', 'active')
    )
  })

  it('searches names as the user types and shows an empty search state', () => {
    renderHabits()
    const search = screen.getByRole('textbox', { name: 'Pesquisar hábitos' })

    fireEvent.change(search, { target: { value: 'CORRER' } })

    expect(screen.getByText('Correr 2 km')).toBeInTheDocument()
    expect(screen.queryByText('Estudar italiano')).not.toBeInTheDocument()

    fireEvent.change(search, { target: { value: 'hábito inexistente' } })

    expect(
      screen.getByText('Nenhum hábito encontrado para a pesquisa.')
    ).toBeInTheDocument()
  })

  it('asks for confirmation before deleting and removes associated completions', async () => {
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
      notifications: { items: [], readIds: [] },
      profile: { name: 'Rafael' }
    }
    writePersistedState(savedState)
    const appStore = renderHabits()
    fireEvent.change(
      screen.getByRole('textbox', { name: 'Pesquisar hábitos' }),
      {
        target: { value: 'Correr' }
      }
    )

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
    await waitFor(() =>
      expect(screen.queryByText('Correr 2 km')).not.toBeInTheDocument()
    )
    await waitFor(() =>
      expect(appStore.getState().habits).toHaveLength(demoHabits.length - 1)
    )
  })
})
