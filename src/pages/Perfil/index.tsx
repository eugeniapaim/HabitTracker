import {
  ChangeEvent,
  FormEvent,
  MouseEvent as ReactMouseEvent,
  useEffect,
  useState
} from 'react'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { signOut } from '../../store/slices/authSlice'
import {
  saveProfileSupabase,
  savePreferencesSupabase
} from '../../store/supabaseWritesSlice'
import { supabase } from '../../lib/supabase'
import * as S from './styles'

const Perfil = () => {
  const dispatch = useAppDispatch()
  const auth = useAppSelector((state) => state.auth)
  const profile = useAppSelector((state) => state.profile)
  const filters = useAppSelector((state) => state.filters)
  const supabaseData = useAppSelector((state) => state.supabaseData)
  const [name, setName] = useState(profile.name)
  const [searchQuery, setSearchQuery] = useState(filters.searchQuery ?? '')
  const [habitFilter, setHabitFilter] = useState(
    filters.habitFilter ?? 'active'
  )
  const [habitSort, setHabitSort] = useState(filters.habitSort ?? 'createdAt')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPreferences, setSavingPreferences] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [feedbackError, setFeedbackError] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)

  useEffect(() => setName(profile.name), [profile.name])

  const showFeedback = (message: string, error = false) => {
    setFeedback(message)
    setFeedbackError(error)
  }

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name.trim()) {
      showFeedback('Informe um nome válido.', true)
      return
    }
    setSavingProfile(true)
    try {
      await dispatch(saveProfileSupabase(name)).unwrap()
      showFeedback('Nome atualizado com sucesso.')
    } catch (error) {
      showFeedback(
        typeof error === 'string'
          ? error
          : 'Não foi possível atualizar o nome.',
        true
      )
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePreferencesSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSavingPreferences(true)
    try {
      await dispatch(
        savePreferencesSupabase({
          searchQuery,
          habitFilter,
          habitSort
        })
      ).unwrap()
      showFeedback('Preferências salvas com sucesso.')
    } catch (error) {
      showFeedback(
        typeof error === 'string'
          ? error
          : 'Não foi possível salvar as preferências.',
        true
      )
    } finally {
      setSavingPreferences(false)
    }
  }

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (newPassword.length < 6) {
      showFeedback('A nova senha deve ter pelo menos 6 caracteres.', true)
      return
    }
    if (newPassword !== confirmPassword) {
      showFeedback('As senhas não coincidem.', true)
      return
    }
    setChangingPassword(true)
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      })
      if (error) throw error
      setNewPassword('')
      setConfirmPassword('')
      showFeedback('Senha alterada com sucesso.')
    } catch {
      showFeedback('Não foi possível alterar a senha.', true)
    } finally {
      setChangingPassword(false)
    }
  }

  if (supabaseData.loading) {
    return <S.StatusMessage>Carregando seu perfil...</S.StatusMessage>
  }

  if (supabaseData.error) {
    return (
      <S.StatusMessage data-error="true" role="alert">
        Não foi possível carregar seu perfil: {supabaseData.error}
      </S.StatusMessage>
    )
  }

  return (
    <S.Page>
      <S.Header>
        <h1>Meu Perfil</h1>
        <p>Consulte seus dados e personalize sua experiência no aplicativo.</p>
      </S.Header>

      {feedback && (
        <S.Feedback
          role={feedbackError ? 'alert' : 'status'}
          $error={feedbackError}
        >
          {feedback}
        </S.Feedback>
      )}

      <S.Grid>
        <S.Panel>
          <h2>Informações pessoais</h2>
          <p>Atualize as informações associadas à sua conta.</p>
          <S.Form onSubmit={handleProfileSubmit}>
            <S.Field>
              Nome
              <input
                value={name}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setName(event.target.value)
                }
                maxLength={40}
                autoComplete="name"
              />
            </S.Field>
            <S.Field>
              E-mail
              <input value={auth.user?.email ?? ''} disabled />
            </S.Field>
            <S.Actions>
              <button type="submit" disabled={savingProfile || !name.trim()}>
                {savingProfile ? 'Salvando...' : 'Salvar perfil'}
              </button>
            </S.Actions>
          </S.Form>
        </S.Panel>

        <S.Panel>
          <h2>Preferências</h2>
          <p>Defina como os hábitos devem ser apresentados e filtrados.</p>
          <S.Form onSubmit={handlePreferencesSubmit}>
            <S.Field>
              Pesquisa inicial
              <input
                value={searchQuery}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setSearchQuery(event.target.value)
                }
                placeholder="Pesquisa salva"
              />
            </S.Field>
            <S.Field>
              Filtro de hábitos
              <select
                value={habitFilter}
                onChange={(event) =>
                  setHabitFilter(event.target.value as typeof habitFilter)
                }
              >
                <option value="active">Ativos</option>
                <option value="completed-today">Concluídos hoje</option>
                <option value="pending-today">Pendentes hoje</option>
                <option value="archived">Arquivados</option>
              </select>
            </S.Field>
            <S.Field>
              Ordenação
              <select
                value={habitSort}
                onChange={(event) =>
                  setHabitSort(event.target.value as typeof habitSort)
                }
              >
                <option value="createdAt">Data de criação</option>
                <option value="name">Nome</option>
                <option value="streak">Progresso</option>
              </select>
            </S.Field>
            <S.Actions>
              <button type="submit" disabled={savingPreferences}>
                {savingPreferences ? 'Salvando...' : 'Salvar preferências'}
              </button>
            </S.Actions>
          </S.Form>
        </S.Panel>

        <S.SecurityPanel>
          <h2>Segurança</h2>
          <p>Altere sua senha sem armazená-la no Redux ou no navegador.</p>
          <S.Form onSubmit={handlePasswordSubmit}>
            <S.Field>
              Nova senha
              <input
                type="password"
                value={newPassword}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setNewPassword(event.target.value)
                }
                minLength={6}
                autoComplete="new-password"
              />
            </S.Field>
            <S.Field>
              Confirmar nova senha
              <input
                type="password"
                value={confirmPassword}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setConfirmPassword(event.target.value)
                }
                minLength={6}
                autoComplete="new-password"
              />
            </S.Field>
            <S.Actions>
              <button type="submit" disabled={changingPassword}>
                {changingPassword ? 'Alterando...' : 'Alterar senha'}
              </button>
            </S.Actions>
          </S.Form>
          <S.SecurityActions>
            <span />
            <button
              type="button"
              className="danger"
              onClick={() => setConfirmLogout(true)}
            >
              Sair da conta
            </button>
          </S.SecurityActions>
        </S.SecurityPanel>
      </S.Grid>

      {confirmLogout && (
        <S.ConfirmOverlay
          role="presentation"
          onMouseDown={(event: ReactMouseEvent<HTMLDivElement>) =>
            event.target === event.currentTarget && setConfirmLogout(false)
          }
        >
          <S.ConfirmDialog
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
          >
            <h2 id="logout-title">Sair da conta?</h2>
            <p>Você precisará entrar novamente para acessar seus dados.</p>
            <S.ConfirmActions>
              <button type="button" onClick={() => setConfirmLogout(false)}>
                Cancelar
              </button>
              <button
                type="button"
                className="danger"
                onClick={() => dispatch(signOut())}
              >
                Sair
              </button>
            </S.ConfirmActions>
          </S.ConfirmDialog>
        </S.ConfirmOverlay>
      )}
    </S.Page>
  )
}

export default Perfil
