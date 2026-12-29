import { FormEvent, useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { clearAuthFeedback, signIn, signUp } from '../../store/slices/authSlice'
import * as S from './styles'

const AuthPage = () => {
  const dispatch = useAppDispatch()
  const { error, message } = useAppSelector((state) => state.auth)
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    dispatch(clearAuthFeedback())
  }, [dispatch, mode])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    if (mode === 'signup') {
      await dispatch(signUp({ name, email, password }))
    } else {
      await dispatch(signIn({ email, password }))
    }
    setSubmitting(false)
  }

  return (
    <S.Page>
      <S.Card>
        <S.Brand aria-label="Habit Tracker">
          <S.Logo viewBox="0 0 44 44" aria-hidden="true">
            <rect width="44" height="44" rx="22" fill="#111111" />
            <path
              d="M0.975266 12.3503L5.03777 0.975266M5.85027 12.3503L9.91277 0.975266M10.7253 12.3503L14.7878 0.975266"
              stroke="white"
              strokeWidth="1.95"
              strokeLinecap="round"
              transform="translate(14.1 15.8)"
            />
          </S.Logo>
          Habit Tracker
        </S.Brand>
        <S.Heading>
          <h1>{mode === 'signup' ? 'Criar conta' : 'Entrar'}</h1>
          <p>
            {mode === 'signup'
              ? 'Cadastre-se para acompanhar seus hábitos.'
              : 'Acesse sua conta para continuar.'}
          </p>
        </S.Heading>

        <S.Form onSubmit={handleSubmit} noValidate>
          {mode === 'signup' && (
            <S.Field>
              <label htmlFor="auth-name">Nome</label>
              <input
                id="auth-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                maxLength={100}
                required
              />
            </S.Field>
          )}
          <S.Field>
            <label htmlFor="auth-email">E-mail</label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </S.Field>
          <S.Field>
            <label htmlFor="auth-password">Senha</label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={
                mode === 'signup' ? 'new-password' : 'current-password'
              }
              minLength={6}
              required
            />
          </S.Field>

          {error && <S.Feedback role="alert">{error}</S.Feedback>}
          {message && <S.Feedback role="status">{message}</S.Feedback>}

          <S.Submit type="submit" disabled={submitting}>
            {submitting
              ? 'Aguarde...'
              : mode === 'signup'
              ? 'Cadastrar'
              : 'Entrar'}
          </S.Submit>
        </S.Form>

        <S.Switch>
          {mode === 'signup'
            ? 'Já possui uma conta?'
            : 'Ainda não possui conta?'}
          <button
            type="button"
            onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}
          >
            {mode === 'signup' ? 'Entrar' : 'Cadastrar'}
          </button>
        </S.Switch>
      </S.Card>
    </S.Page>
  )
}

export default AuthPage
