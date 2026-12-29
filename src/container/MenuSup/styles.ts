import styled from 'styled-components'

export const NavBarSup = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  height: 60px;
  margin-bottom: 16px;

  @media (max-width: 720px) {
    min-width: 0;
    height: 48px;
    margin-bottom: 10px;
  }
`
