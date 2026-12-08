import styled from 'styled-components'

export const Dashboard = styled.section`
  color: #111;
  min-width: 0;

  span,
  p {
    font-size: 12px !important;
  }
`

export const TopCards = styled.div`
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  gap: 12px;
`

export const BottomCards = styled.div`
  display: grid;
  grid-template-columns: 0.85fr 0.85fr 1.3fr;
  gap: 12px;
  margin-top: 12px;
  align-items: start;
`
