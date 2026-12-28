import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Session, User } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'
import { setUserName } from './profileSlice'

export type AuthUser = {
  id: string
  email: string
  name: string
}

type AuthState = {
  user: AuthUser | null
  loading: boolean
  error: string | null
  message: string | null
}

export const initialAuthState: AuthState = {
  user: null,
  loading: true,
  error: null,
  message: null
}

export const getAuthErrorMessage = (message: string): string => {
  const normalized = message.toLowerCase()
  if (normalized.includes('invalid login credentials')) {
    return 'E-mail ou senha inválidos.'
  }
  if (normalized.includes('email address')) {
    return 'Informe um e-mail válido.'
  }
  if (normalized.includes('password')) {
    return 'A senha deve ter pelo menos 6 caracteres.'
  }
  if (normalized.includes('user already registered')) {
    return 'Já existe uma conta com este e-mail.'
  }
  if (normalized.includes('signup is disabled')) {
    return 'O cadastro está temporariamente indisponível.'
  }
  if (normalized.includes('network')) {
    return 'Não foi possível conectar ao Supabase. Verifique sua internet.'
  }
  return 'Não foi possível concluir a operação. Tente novamente.'
}

const toAuthUser = (user: User): AuthUser => ({
  id: user.id,
  email: user.email ?? '',
  name:
    typeof user.user_metadata?.name === 'string' ? user.user_metadata.name : ''
})

export const initializeAuth = createAsyncThunk('auth/initialize', async () => {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data.session
})

export const signUp = createAsyncThunk(
  'auth/signUp',
  async (
    {
      name,
      email,
      password
    }: { name: string; email: string; password: string },
    { rejectWithValue, dispatch }
  ) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name: name.trim() } }
    })
    if (error) {
      return rejectWithValue(getAuthErrorMessage(error.message))
    }
    if (!data.session) {
      return { session: null, confirmationRequired: true }
    }
    dispatch(setUserName(toAuthUser(data.session.user).name))
    return { session: data.session, confirmationRequired: false }
  }
)

export const signIn = createAsyncThunk(
  'auth/signIn',
  async (
    { email, password }: { email: string; password: string },
    { rejectWithValue, dispatch }
  ) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    if (error) {
      return rejectWithValue(getAuthErrorMessage(error.message))
    }
    if (data.session) {
      dispatch(setUserName(toAuthUser(data.session.user).name))
    }
    return data.session
  }
)

export const signOut = createAsyncThunk(
  'auth/signOut',
  async (_, { rejectWithValue }) => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      return rejectWithValue(getAuthErrorMessage(error.message))
    }
  }
)

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    setSession: (state, action: PayloadAction<Session | null>) => {
      state.user = action.payload ? toAuthUser(action.payload.user) : null
      state.loading = false
      state.error = null
      if (action.payload) {
        state.message = null
      }
    },
    clearAuthFeedback: (state) => {
      state.error = null
      state.message = null
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(initializeAuth.pending, (state) => {
        state.loading = true
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.user = action.payload ? toAuthUser(action.payload.user) : null
        state.loading = false
        state.error = null
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.user = null
        state.loading = false
        state.error = 'Não foi possível verificar sua sessão.'
      })
      .addCase(signUp.pending, (state) => {
        state.loading = false
        state.error = null
        state.message = null
      })
      .addCase(signUp.fulfilled, (state, action) => {
        if (action.payload.confirmationRequired) {
          state.message =
            'Confira seu e-mail para confirmar o cadastro antes de entrar.'
        } else {
          state.user = action.payload.session
            ? toAuthUser(action.payload.session.user)
            : null
        }
      })
      .addCase(signUp.rejected, (state, action) => {
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Não foi possível criar a conta.'
      })
      .addCase(signIn.pending, (state) => {
        state.loading = false
        state.error = null
        state.message = null
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.user = action.payload ? toAuthUser(action.payload.user) : null
      })
      .addCase(signIn.rejected, (state, action) => {
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Não foi possível entrar.'
      })
      .addCase(signOut.pending, (state) => {
        state.error = null
      })
      .addCase(signOut.fulfilled, (state) => {
        state.user = null
        state.error = null
        state.message = null
      })
      .addCase(signOut.rejected, (state, action) => {
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Não foi possível sair.'
      })
  }
})

export const { setSession, clearAuthFeedback } = authSlice.actions
export default authSlice.reducer
