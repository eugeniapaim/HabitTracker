import styled from 'styled-components'

export const WrapperBotoes = styled.div`
  display: flex;
  align-items: center;
  margin-right: 0;
  gap: 8px;

  @media (max-width: 720px) {
    display: none;
  }
`

export const Botao = styled.div`
  border: none;
  padding: 0;
  background: transparent;
  display: flex;
  align-items: center;

  &:focus-visible {
    outline: 2px solid #9b8cf2;
    outline-offset: 3px;
  }
`
