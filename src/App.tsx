/* eslint-disable react/jsx-no-undef */
import { useEffect, useRef } from 'react'
import BarraLateral from './container/BarraLateral'
import { Container, GlobalStyle } from './styles'
import { NavBar } from './container/MenuSup'
import Dashboard from './pages/Dashboard'
import AuthPage from './pages/Auth'
import { useAppDispatch, useAppSelector } from './store/hooks'
import { initializeAuth, setSession } from './store/slices/authSlice'
import { supabase } from './lib/supabase'
import { setUserName } from './store/slices/profileSlice'
import styled from 'styled-components'
import { clearSupabaseData, loadSupabaseData } from './store/supabaseDataSlice'
import { createAuthLoadGate } from './store/authLoadGate'

const SLoading = styled.main`
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #dfe3df;
`

const SLoadError = styled.main`
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #dfe3df;

  section {
    width: min(420px, 100%);
    border-radius: 16px;
    background: #ffffff;
    padding: 24px;
    text-align: center;
  }

  p {
    color: #9e3527;
    margin: 12px 0 18px;
  }

  button {
    height: 42px;
    border: 0;
    border-radius: 8px;
    padding: 0 16px;
    background: #6c63ff;
    color: #ffffff;
    font: inherit;
    font-weight: 800;
    cursor: pointer;
  }
`

function App() {
  const dispatch = useAppDispatch()
  const auth = useAppSelector((state) => state.auth)
  const authData = useAppSelector((state) => state.supabaseData)
  const authLoadGate = useRef(createAuthLoadGate())

  useEffect(() => {
    dispatch(initializeAuth())
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      dispatch(setSession(session))
      if (session) {
        const name = session.user.user_metadata?.name
        if (typeof name === 'string' && name.trim()) {
          dispatch(setUserName(name))
        }
      }
    })
    return () => data.subscription.unsubscribe()
  }, [dispatch])

  useEffect(() => {
    if (auth.loading) return
    const currentUser = auth.user
    if (!currentUser) {
      authLoadGate.current.reset()
      dispatch(clearSupabaseData())
      return
    }
    if (!authLoadGate.current.shouldLoad(currentUser.id)) return
    dispatch(clearSupabaseData()).then(() => {
      dispatch(loadSupabaseData({ id: currentUser.id, name: currentUser.name }))
    })
  }, [auth.loading, auth.user, dispatch])

  if (auth.loading) {
    return (
      <>
        <GlobalStyle />
        <SLoading>Carregando...</SLoading>
      </>
    )
  }

  if (!auth.user) {
    return (
      <>
        <GlobalStyle />
        <AuthPage />
      </>
    )
  }

  if (authData.loading) {
    return (
      <>
        <GlobalStyle />
        <SLoading>Carregando seus dados...</SLoading>
      </>
    )
  }

  if (authData.error) {
    return (
      <>
        <GlobalStyle />
        <SLoadError>
          <section>
            <h1>Erro ao carregar</h1>
            <p role="alert">{authData.error}</p>
            <button
              type="button"
              onClick={() => {
                if (!auth.user) return
                dispatch(
                  loadSupabaseData({
                    id: auth.user.id,
                    name: auth.user.name
                  })
                )
              }}
            >
              Tentar novamente
            </button>
          </section>
        </SLoadError>
      </>
    )
  }

  return (
    <div className="App">
      <GlobalStyle />
      <Container>
        <BarraLateral></BarraLateral>
        <main>
          <NavBar></NavBar>
          <Dashboard />
        </main>
      </Container>
    </div>
  )
}

export default App
