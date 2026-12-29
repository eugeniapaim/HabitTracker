/* eslint-disable react/jsx-no-undef */
import { useEffect, useRef, useState } from 'react'
import BarraLateral from './container/BarraLateral'
import { Container, GlobalStyle } from './styles'
import { NavBar } from './container/MenuSup'
import Dashboard from './pages/Dashboard'
import Habitos from './pages/Habitos'
import CalendarioPage from './pages/Calendario'
import Estatisticas from './pages/Estatisticas'
import Sequencias from './pages/Sequencias'
import Perfil from './pages/Perfil'
import AuthPage from './pages/Auth'
import { useAppDispatch, useAppSelector } from './store/hooks'
import { initializeAuth, setSession } from './store/slices/authSlice'
import { supabase, supabaseConfigError } from './lib/supabase'
import { setUserName } from './store/slices/profileSlice'
import styled from 'styled-components'
import { clearSupabaseData, loadSupabaseData } from './store/supabaseDataSlice'
import { createAuthLoadGate } from './store/authLoadGate'
import { clearWriteError } from './store/supabaseWritesSlice'
import {
  declineMigration,
  inspectLegacyMigration,
  migrateLegacyState
} from './store/migration'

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

const ConfigError = styled.main`
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #dfe3df;

  section {
    width: min(520px, 100%);
    border-radius: 18px;
    background: #ffffff;
    padding: 24px;
  }

  p {
    margin-top: 10px;
    color: #9e3527;
  }
`

const MigrationOverlay = styled.div`
  position: fixed;
  z-index: 120;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(17, 17, 17, 0.42);

  section {
    width: min(460px, 100%);
    border-radius: 18px;
    background: #ffffff;
    padding: 24px;
    box-shadow: 0 18px 48px rgba(31, 30, 38, 0.22);
  }

  p {
    color: #5f6661;
    margin: 12px 0;
  }
`

const MigrationActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 18px;

  button {
    height: 42px;
    border-radius: 8px;
    padding: 0 14px;
    font: inherit;
    font-weight: 800;
    cursor: pointer;
  }
`

function App() {
  const dispatch = useAppDispatch()
  const [activePage, setActivePage] = useState<
    | 'dashboard'
    | 'habitos'
    | 'calendario'
    | 'estatisticas'
    | 'sequencias'
    | 'perfil'
  >('dashboard')
  const auth = useAppSelector((state) => state.auth)
  const authData = useAppSelector((state) => state.supabaseData)
  const writeError = useAppSelector((state) => state.writes.error)
  const migration = useAppSelector((state) => state.migration)
  const authLoadGate = useRef(createAuthLoadGate())

  useEffect(() => {
    if (supabaseConfigError) return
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
    if (supabaseConfigError) return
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
          dispatch(
            inspectLegacyMigration({
              userId: currentUser.id,
              accountLabel: currentUser.email
            })
          )
        } else {
          authLoadGate.current.reset()
        }
      })
    })
  }, [auth.loading, auth.user, dispatch])

  if (supabaseConfigError) {
    return (
      <>
        <GlobalStyle />
        <ConfigError>
          <section role="alert">
            <h1>Configuracao incompleta</h1>
            <p>{supabaseConfigError}</p>
          </section>
        </ConfigError>
      </>
    )
  }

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
          <BarraLateral activePage={activePage} onNavigate={setActivePage} />
          <main>
            <NavBar></NavBar>
            {activePage === 'habitos' ? (
              <Habitos />
            ) : activePage === 'calendario' ? (
              <CalendarioPage />
            ) : activePage === 'estatisticas' ? (
              <Estatisticas />
            ) : activePage === 'sequencias' ? (
              <Sequencias />
            ) : activePage === 'perfil' ? (
              <Perfil />
            ) : (
              <Dashboard />
            )}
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
      {migration.open && (
        <MigrationOverlay role="presentation">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="migration-title"
          >
            <h2 id="migration-title">Migrar dados antigos</h2>
            <p>
              Encontramos {migration.habitCount} hábito
              {migration.habitCount === 1 ? '' : 's'} salvo
              {migration.habitCount === 1 ? '' : 's'} no navegador.
            </p>
            <p>
              Migrar para a conta <strong>{migration.accountLabel}</strong>?
            </p>
            {migration.error && <p role="alert">{migration.error}</p>}
            <MigrationActions>
              <button
                type="button"
                onClick={() => dispatch(declineMigration())}
                disabled={migration.loading}
              >
                Não migrar
              </button>
              <button
                type="button"
                disabled={migration.loading}
                onClick={() =>
                  auth.user &&
                  dispatch(
                    migrateLegacyState({
                      userId: auth.user.id,
                      accountLabel: auth.user.email
                    })
                  )
                }
              >
                {migration.loading
                  ? 'Migrando...'
                  : migration.error
                  ? 'Tentar novamente'
                  : 'Migrar dados'}
              </button>
            </MigrationActions>
          </section>
        </MigrationOverlay>
      )}
    </>
  )
}

export default App
