import styled, { createGlobalStyle } from 'styled-components'

export const GlobalStyle = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: 'Manrope', sans-serif;
    font-weight: 600;
  }
  html, body, #root { min-height: 100%; }
  body { background: #dfe3df; }
`
export const Container = styled.div`
  background: #f1f3f1;
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr);
  grid-template-rows: auto;
  width: min(100%, 1180px);
  min-height: 100vh;
  margin: 0 auto;
  padding: 10px 18px 10px 10px;
  gap: 24px;
  border-radius: 24px;

  @media (max-width: 720px) {
    grid-template-columns: 48px minmax(0, 1fr);
    padding: 8px;
    gap: 16px;
    border-radius: 0;
  }
`
