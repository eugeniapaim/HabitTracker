import * as S from './styles'
import * as I from '../../components/IconesMenu'
import { useState } from 'react'

const BarraLateral = () => {
  const [activeItem, setActiveItem] = useState('tarefas')

  return (
    <S.BarraLateral>
      <S.LogoButton type="button" aria-label="Página inicial">
        <S.Logo viewBox="0 0 64 64" aria-hidden="true">
          <rect width="64" height="64" rx="32" fill="#111111" />
          <path
            d="M26.3125 37.6875L30.375 26.3125M31.1875 37.6875L35.25 26.3125M36.0625 37.6875L40.125 26.3125"
            stroke="white"
            strokeWidth="1.95"
            strokeLinecap="round"
          />
        </S.Logo>
      </S.LogoButton>

      <S.MenuOpcoes>
        <S.MenuSuperior>
          <S.ListaIcones>
            <S.ItemIcone
              type="button"
              aria-label="Visão geral"
              $active={activeItem === 'visao-geral'}
              onClick={() => setActiveItem('visao-geral')}
            >
              <I.Grid />
            </S.ItemIcone>

            <S.ItemIcone
              type="button"
              aria-label="Tarefas"
              $active={activeItem === 'tarefas'}
              onClick={() => setActiveItem('tarefas')}
            >
              <I.Tarefa />
            </S.ItemIcone>

            <S.ItemIcone
              type="button"
              aria-label="Calendário"
              $active={activeItem === 'calendario'}
              onClick={() => setActiveItem('calendario')}
            >
              <I.Calendario />
            </S.ItemIcone>

            <S.ItemIcone
              type="button"
              aria-label="Estatísticas"
              $active={activeItem === 'estatisticas'}
              onClick={() => setActiveItem('estatisticas')}
            >
              <I.Estatisticas />
            </S.ItemIcone>

            <S.ItemIcone
              type="button"
              aria-label="Conquistas"
              $active={activeItem === 'conquistas'}
              onClick={() => setActiveItem('conquistas')}
            >
              <I.Trofeu />
            </S.ItemIcone>
          </S.ListaIcones>
        </S.MenuSuperior>

        <S.MenuInferior>
          <S.ListaIcones>
            <S.ItemIcone
              type="button"
              aria-label="Configurações"
              $active={activeItem === 'configuracoes'}
              onClick={() => setActiveItem('configuracoes')}
            >
              <I.Configuracoes />
            </S.ItemIcone>

            <S.ItemIcone
              type="button"
              aria-label="Sair"
              $active={activeItem === 'sair'}
              onClick={() => setActiveItem('sair')}
            >
              <I.Sair />
            </S.ItemIcone>
          </S.ListaIcones>
        </S.MenuInferior>
      </S.MenuOpcoes>
    </S.BarraLateral>
  )
}

export default BarraLateral
