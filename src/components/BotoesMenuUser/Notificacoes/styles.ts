import styled from 'styled-components'

export const Botao = styled.button`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border: none;
  border-radius: 50%;
  background-color: #ffffff;
  color: #000000;
  cursor: pointer;
  flex-shrink: 0;
  transition: transform 0.15s ease;

  &:hover {
    transform: translateY(-1px);
  }
`

export const Container = styled.div`
  position: relative;
  display: flex;
`

export const Badge = styled.span`
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: #ef5350;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
`

export const Panel = styled.div`
  position: absolute;
  z-index: 30;
  top: 58px;
  right: 0;
  width: min(340px, calc(100vw - 32px));
  max-height: 480px;
  overflow: hidden;
  border: 1px solid #ebe8f4;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 12px 32px rgba(31, 30, 38, 0.14);
  contain: paint;
`

export const ScrollArea = styled.div`
  max-height: 462px; /* 478px - 16px das margens */
  margin: 8px 4px 8px 0; /* afasta a barra do topo, da direita e da base */
  padding: 8px 10px 8px 16px;
  overflow-y: auto;
  overflow-x: hidden;

  /* Só para navegadores sem ::-webkit-scrollbar (ex.: Firefox) */
  @supports not selector(::-webkit-scrollbar) {
    scrollbar-width: thin;
    scrollbar-color: #c8c4d6 transparent;
  }

  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    border: 2px solid transparent;
    border-radius: 8px;
    background: #c8c4d6;
    background-clip: padding-box;
  }
`

export const PanelHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebe8f4;
`

export const MarkAll = styled.button`
  border: none;
  background: transparent;
  color: #6c63ff;
  cursor: pointer;
  font-size: 12px;
`

export const SectionTitle = styled.h3`
  margin: 0;
  padding: 12px 0 8px;
  color: #777384;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.04em;

  &:not(:first-of-type) {
    margin-top: 12px;
    border-top: 1px solid #ebe8f4;
  }
`

export const Item = styled.button<{ $unread: boolean }>`
  width: 100%;
  border: none;
  border-left: 3px solid
    ${({ $unread }) => ($unread ? '#6c63ff' : 'transparent')};
  border-radius: 8px;
  background: ${({ $unread }) => ($unread ? '#f7f5ff' : '#ffffff')};
  padding: 10px;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 3px;

  small {
    color: #9a96a5;
  }

  & + & {
    margin-top: 6px;
  }
`

export const Empty = styled.p`
  color: #777384;
  font-size: 13px;
  margin: 8px 0;
`
