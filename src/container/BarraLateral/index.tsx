import * as S from './styles'
import * as I from '../../components/IconesMenu'
import { useEffect, useRef, useState } from 'react'
import HabitForm from '../../components/HabitForm'
import { useAppDispatch } from '../../store/hooks'
import { signOut } from '../../store/slices/authSlice'

const navigationItems = [
  { id: 'visao-geral', label: 'Visão geral', icon: <I.Grid /> },
  { id: 'tarefas', label: 'Tarefas', icon: <I.Tarefa /> },
  { id: 'calendario', label: 'Calendário', icon: <I.Calendario /> },
  { id: 'estatisticas', label: 'Estatísticas', icon: <I.Estatisticas /> },
  { id: 'sequencias', label: 'Sequências', icon: <I.Trofeu /> },
  { id: 'perfil', label: 'Meu perfil', icon: <I.Configuracoes /> },
  { id: 'sair', label: 'Sair', icon: <I.Sair /> }
]

type Page =
  | 'dashboard'
  | 'habitos'
  | 'calendario'
  | 'estatisticas'
  | 'sequencias'
  | 'perfil'

interface BarraLateralProps {
  activePage: Page
  onNavigate: (page: Page) => void
}

const BarraLateral = ({ activePage, onNavigate }: BarraLateralProps) => {
  const dispatch = useAppDispatch()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const mobileMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isMobileMenuOpen) return

    const closeOutside = (event: MouseEvent | TouchEvent) => {
      if (
        mobileMenuRef.current &&
        event.target instanceof Node &&
        !mobileMenuRef.current.contains(event.target)
      ) {
        setIsMobileMenuOpen(false)
      }
    }
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMobileMenuOpen(false)
    }

    document.addEventListener('mousedown', closeOutside)
    document.addEventListener('touchstart', closeOutside)
    document.addEventListener('keydown', closeWithEscape)
    return () => {
      document.removeEventListener('mousedown', closeOutside)
      document.removeEventListener('touchstart', closeOutside)
      document.removeEventListener('keydown', closeWithEscape)
    }
  }, [isMobileMenuOpen])

  const selectMobileItem = (id: string) => {
    setIsMobileMenuOpen(false)
    if (id === 'visao-geral') onNavigate('dashboard')
    if (id === 'tarefas') onNavigate('habitos')
    if (id === 'calendario') onNavigate('calendario')
    if (id === 'estatisticas') onNavigate('estatisticas')
    if (id === 'sequencias') onNavigate('sequencias')
    if (id === 'perfil') onNavigate('perfil')
  }

  return (
    <>
      <S.BarraLateral>
        <S.LogoButton
          type="button"
          aria-label="Página inicial"
          onClick={() => onNavigate('dashboard')}
        >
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
        </S.LogoButton>

        <S.MenuOpcoes>
          <S.MenuSuperior>
            <S.ListaIcones>
              {navigationItems.slice(0, 5).map((item) => (
                <S.ItemIcone
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  $active={
                    (item.id === 'tarefas' && activePage === 'habitos') ||
                    (item.id === 'calendario' && activePage === 'calendario') ||
                    (item.id === 'estatisticas' &&
                      activePage === 'estatisticas') ||
                    (item.id === 'sequencias' && activePage === 'sequencias') ||
                    (item.id === 'perfil' && activePage === 'perfil')
                  }
                  onClick={() => {
                    if (item.id === 'visao-geral') onNavigate('dashboard')
                    if (item.id === 'tarefas') onNavigate('habitos')
                    if (item.id === 'calendario') onNavigate('calendario')
                    if (item.id === 'estatisticas') onNavigate('estatisticas')
                    if (item.id === 'sequencias') onNavigate('sequencias')
                    if (item.id === 'perfil') onNavigate('perfil')
                  }}
                >
                  {item.icon}
                </S.ItemIcone>
              ))}
            </S.ListaIcones>
          </S.MenuSuperior>

          <S.MenuInferior>
            <S.ListaIcones>
              {navigationItems.slice(5).map((item) => (
                <S.ItemIcone
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  $active={item.id === 'perfil' && activePage === 'perfil'}
                  onClick={() => {
                    if (item.id === 'perfil') onNavigate('perfil')
                    if (item.id === 'sair') dispatch(signOut())
                  }}
                >
                  {item.icon}
                </S.ItemIcone>
              ))}
            </S.ListaIcones>
          </S.MenuInferior>
        </S.MenuOpcoes>
      </S.BarraLateral>

      <S.MobileActions ref={mobileMenuRef}>
        {isMobileMenuOpen && (
          <>
            <S.MobileBackdrop
              aria-hidden="true"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <S.MobileMenu role="menu" aria-label="Navegação principal">
              {navigationItems.map((item) => (
                <S.MobileMenuItem
                  key={item.id}
                  type="button"
                  role="menuitem"
                  $active={
                    (item.id === 'tarefas' && activePage === 'habitos') ||
                    (item.id === 'calendario' && activePage === 'calendario') ||
                    (item.id === 'estatisticas' &&
                      activePage === 'estatisticas') ||
                    (item.id === 'sequencias' && activePage === 'sequencias') ||
                    (item.id === 'perfil' && activePage === 'perfil')
                  }
                  onClick={() => {
                    selectMobileItem(item.id)
                    if (item.id === 'sair') dispatch(signOut())
                  }}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </S.MobileMenuItem>
              ))}
            </S.MobileMenu>
          </>
        )}

        <S.AddHabitButton
          type="button"
          aria-label="Adicionar novo hábito"
          onClick={() => {
            setIsMobileMenuOpen(false)
            setIsFormOpen(true)
          }}
        >
          <svg
            aria-hidden="true"
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </S.AddHabitButton>

        <S.MobileBar>
          <S.MobileMenuButton
            type="button"
            aria-label={isMobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </S.MobileMenuButton>
        </S.MobileBar>
      </S.MobileActions>

      {isFormOpen && <HabitForm onClose={() => setIsFormOpen(false)} />}
    </>
  )
}

export default BarraLateral
