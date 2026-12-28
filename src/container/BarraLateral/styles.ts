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

  @media (max-width: 720px) {
    display: none;
  }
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

export const MobileActions = styled.div`
  display: none;

  @media (max-width: 720px) {
    display: block;
  }
`

export const MobileBar = styled.nav`
  display: none;

  @media (max-width: 720px) {
    position: fixed;
    left: 12px;
    bottom: calc(12px + env(safe-area-inset-bottom));
    z-index: 40;
    width: 56px;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #111111;
    border: 1px solid rgb(255 255 255 / 8%);
    border-radius: 50%;
    box-shadow: 0 8px 24px rgb(17 17 17 / 24%);
  }
`

export const MobileMenuButton = styled.button`
  display: none;

  @media (max-width: 720px) {
    width: 54px;
    height: 54px;
    padding: 15px 14px;
    border: 0;
    border-radius: 50%;
    background: #111111;
    color: #fff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    cursor: pointer;

    span {
      width: 22px;
      height: 2px;
      border-radius: 2px;
      background: #fff;
    }

    &:focus-visible {
      outline: 2px solid #d9ed61;
      outline-offset: 3px;
    }
  }
`

export const MobileMenu = styled.div`
  display: none;

  @media (max-width: 720px) {
    position: fixed;
    left: 12px;
    right: 12px;
    bottom: calc(128px + env(safe-area-inset-bottom));
    z-index: 39;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
    max-height: calc(100vh - 180px);
    overflow-y: auto;
    padding: 10px;
    border-radius: 18px;
    background: #111111;
    box-shadow: 0 16px 36px rgb(17 17 17 / 28%);
  }
`

export const MobileBackdrop = styled.div`
  display: none;

  @media (max-width: 720px) {
    position: fixed;
    inset: 0;
    z-index: 38;
    display: block;
  }
`

export const MobileMenuItem = styled.button<{ $active?: boolean }>`
  display: none;

  @media (max-width: 720px) {
    min-width: 0;
    min-height: 48px;
    border: 0;
    border-radius: 12px;
    background: ${({ $active }) => ($active ? '#929292' : 'transparent')};
    color: #fff;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 8px 10px;
    font-size: 12px;
    text-align: left;
    cursor: pointer;

    span {
      width: 30px;
      height: 30px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    svg {
      width: 24px;
      height: 24px;
    }

    &:hover,
    &:focus-visible {
      background: #929292;
      outline: none;
    }
  }
`

export const AddHabitButton = styled.button`
  display: none;

  @media (max-width: 720px) {
    position: fixed;
    left: 16px;
    bottom: calc(76px + env(safe-area-inset-bottom));
    z-index: 41;
    width: 48px;
    height: 48px;
    border: 0;
    border-radius: 50%;
    background: #d9ed61;
    color: #111111;
    box-shadow: 0 8px 22px rgb(91 112 20 / 32%);
    display: grid;
    place-items: center;
    cursor: pointer;

    &:hover {
      background: #cfe55a;
    }

    &:focus-visible {
      outline: 3px solid #fff;
      outline-offset: 3px;
    }
  }
`
