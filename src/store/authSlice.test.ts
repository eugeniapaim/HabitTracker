import { supabase } from '../lib/supabase'
import { createAppStore } from './index'
import { signIn, signOut, signUp } from './slices/authSlice'

describe('Supabase authentication', () => {
  beforeEach(() => {
    window.localStorage.clear()
    jest.clearAllMocks()
  })

  it('sends the name during signUp and shows email confirmation', async () => {
    ;(supabase.auth.signUp as jest.Mock).mockResolvedValue({
      data: { session: null, user: null },
      error: null
    })
    const appStore = createAppStore(window.localStorage)

    await appStore.dispatch(
      signUp({
        name: '  Maria Silva  ',
        email: 'maria@example.com',
        password: 'senha123'
      })
    )

    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email: 'maria@example.com',
      password: 'senha123',
      options: { data: { name: 'Maria Silva' } }
    })
    expect(appStore.getState().auth.message).toBe(
      'Confira seu e-mail para confirmar o cadastro antes de entrar.'
    )
  })

  it('translates invalid credentials to Portuguese', async () => {
    ;(supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
      data: { session: null, user: null },
      error: { message: 'Invalid login credentials' }
    })
    const appStore = createAppStore(window.localStorage)

    await appStore.dispatch(
      signIn({ email: 'maria@example.com', password: 'errada123' })
    )

    expect(appStore.getState().auth.error).toBe('E-mail ou senha inválidos.')
  })

  it('clears the authenticated user after signOut', async () => {
    ;(supabase.auth.signOut as jest.Mock).mockResolvedValue({
      error: null
    })
    const appStore = createAppStore(window.localStorage)

    await appStore.dispatch(signOut())

    expect(appStore.getState().auth.user).toBeNull()
  })
})
