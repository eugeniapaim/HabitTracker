import styled from 'styled-components'

export const BarraLateral = styled.aside`
  position: sticky;
  top: 10px;
  align-self: start;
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
  padding: clamp(12px, 1.75vw, 20px) 0;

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
    width: clamp(24px, 2.75vw, 32px);
    height: clamp(24px, 2.75vw, 32px);
  }
`

export const MenuInferior = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;

  /* Os ícones de configurações e saída também precisam ser mais discretos. */
  ul > button svg {
    width: clamp(24px, 2.75vw, 32px);
    height: clamp(24px, 2.75vw, 32px);
  }
`

export const ListaIcones = styled.ul`
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: clamp(8px, 1.4vw, 16px);
  margin: 0;
  padding: 0;
  list-style: none;
`

export const ItemIcone = styled.button<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  width: clamp(30px, 3.8vw, 44px);
  height: clamp(30px, 3.8vw, 44px);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.15s ease;

  svg {
    width: 100%;
    height: 100%;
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
  width: clamp(32px, 5.5vw, 64px);
  height: clamp(32px, 5.5vw, 64px);
  padding: 0;
  margin: 0 auto 12px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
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
  width: 100%;
  height: 100%;
  flex-shrink: 0;
`
