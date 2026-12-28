/* eslint-disable react/jsx-no-undef */
import { useEffect } from 'react'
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

const SLoading = styled.main`
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #dfe3df;
`

function App() {
  const dispatch = useAppDispatch()
  const auth = useAppSelector((state) => state.auth)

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
