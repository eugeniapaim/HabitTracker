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
import { clearWriteError } from './store/supabaseWritesSlice'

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

const WriteError = styled.div`
  position: fixed;
  z-index: 100;
  left: 50%;
  bottom: 18px;
  transform: translateX(-50%);
  width: min(480px, calc(100vw - 32px));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-radius: 12px;
  background: #9e3527;
  color: #ffffff;
  padding: 12px 14px;
  box-shadow: 0 10px 28px rgba(31, 30, 38, 0.24);

  button {
    border: 0;
    background: transparent;
    color: #ffffff;
    font: inherit;
    cursor: pointer;
  }
`

function App() {
  const dispatch = useAppDispatch()
  const auth = useAppSelector((state) => state.auth)
  const authData = useAppSelector((state) => state.supabaseData)
  const writeError = useAppSelector((state) => state.writes.error)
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
      dispatch(
        loadSupabaseData({ id: currentUser.id, name: currentUser.name })
      ).then((result) => {
        if (loadSupabaseData.fulfilled.match(result)) {
          authLoadGate.current.markLoaded(currentUser.id)
        } else {
          authLoadGate.current.reset()
        }
      })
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
    <>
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
      {writeError && (
        <WriteError role="alert">
          <span>{writeError}</span>
          <button type="button" onClick={() => dispatch(clearWriteError())}>
            Fechar
          </button>
        </WriteError>
      )}
    </>
  )
}

export default App
