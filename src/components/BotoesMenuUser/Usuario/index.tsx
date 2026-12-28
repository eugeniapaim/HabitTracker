import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { signOut } from '../../../store/slices/authSlice'
import { saveProfileSupabase } from '../../../store/supabaseWritesSlice'
import * as S from './styles'

type Props = {
  nome: string
}

const Avatar = ({ nome }: Props) => {
  const dispatch = useAppDispatch()
  const savedName = useAppSelector((state) => state.profile.name)
  const [open, setOpen] = useState(false)
  const [draftName, setDraftName] = useState(savedName)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => setDraftName(savedName), [savedName])

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    try {
      await dispatch(saveProfileSupabase(draftName)).unwrap()
      setOpen(false)
    } catch {
      // Keep the editor open and show the global database error.
    }
  }

  return (
    <S.Container ref={rootRef}>
      <S.AvatarButton
        type="button"
        aria-label="Configurações do perfil"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {nome.charAt(0).toUpperCase()}
      </S.AvatarButton>
      {open && (
        <S.Panel role="dialog" aria-label="Configurações do perfil">
          <strong>Meu perfil</strong>
          <S.Form onSubmit={handleSubmit}>
            <label htmlFor="profile-name">Nome</label>
            <S.Input
              id="profile-name"
              value={draftName}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                setDraftName(event.target.value)
              }
              maxLength={40}
              autoFocus
            />
            <S.Save type="submit" disabled={!draftName.trim()}>
              Salvar
            </S.Save>
            <S.Logout type="button" onClick={() => dispatch(signOut())}>
              Sair
            </S.Logout>
          </S.Form>
        </S.Panel>
      )}
    </S.Container>
  )
}

export default Avatar
