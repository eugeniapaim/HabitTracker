import styled from 'styled-components'

export const BarraLateral = styled.aside`
  width: 100%;
  height: calc(100vh - 20px);
  padding: 10px 0;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
`

export const MenuOpcoes = styled.nav`
  background-color: #111111;
  width: 100%;
  flex: 1;
  border-radius: 32px;
  padding: 20px 0;

  display: flex;
  flex-direction: column;
  justify-content: space-between;
`

export const MenuSuperior = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;

  /* O grid ocupa menos área visual que os demais ícones. */
  ul > button:first-child svg {
    width: 32px;
    height: 32px;
  }
`

export const MenuInferior = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;

  /* Os ícones de configurações e saída também precisam ser mais discretos. */
  ul > button svg {
    width: 32px;
    height: 32px;
  }
`

export const ListaIcones = styled.ul`
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
`

export const ItemIcone = styled.button<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.15s ease;

  svg {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
  }

  ${({ $active }) => $active && `background: #929292;`}
  &:hover {
    transform: scale(1.06);
    background: #929292;
  }
  &:focus-visible {
    outline: 2px solid #9b8cf2;
    outline-offset: 2px;
  }
`

export const LogoButton = styled.button`
  width: 100%;
  height: 64px;
  padding: 0;
  margin: 0 auto 12px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
  display: block;
  transition: transform 0.15s ease;
  &:hover {
    transform: scale(1.06);
  }
  &:focus-visible {
    outline: 2px solid #9b8cf2;
    outline-offset: 2px;
  }
`

export const Logo = styled.svg`
  width: 64px;
  height: 64px;
  margin-bottom: 24px;
  flex-shrink: 0;
`
