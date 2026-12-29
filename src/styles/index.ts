import styled, { createGlobalStyle } from 'styled-components'

export const GlobalStyle = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: 'Manrope', sans-serif;
    font-weight: 600;
  }
  html, body, #root { min-height: 100%; max-width: 100%; }
  html, body, #root, .App { overflow-x: hidden; }
  body { background: #dfe3df; width: 100%; }
  img, svg, canvas, video { max-width: 100%; }
`
export const Container = styled.div`
  background: #f1f3f1;
  display: grid;
  grid-template-columns: clamp(48px, 5vw, 64px) minmax(0, 1fr);
  grid-template-rows: auto;
  width: min(100%, 1180px);
  min-height: 100vh;
  margin: 0 auto;
  padding: 10px 18px 10px 10px;
  gap: clamp(16px, 1.875vw, 24px);
  border-radius: 24px;

  main {
    min-width: 0;
    width: 100%;
  }

  @media (max-width: 980px) {
    width: 100%;
    grid-template-columns: 56px minmax(0, 1fr);
    padding-right: 12px;
  }

  @media (max-width: 720px) {
    display: block;
    width: 100%;
    padding: 8px;
    padding-bottom: calc(112px + env(safe-area-inset-bottom));
    border-radius: 0;
  }
`
