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
  align-items: stretch;
`

export const LeftCards = styled.div`
  display: grid;
  grid-template-rows: 300px auto;
  gap: 12px;
  min-width: 0;
  align-self: start;
`

export const MetricsCards = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  align-items: stretch;
`

export const SideCards = styled.div`
  display: grid;
  grid-template-rows: auto auto;
  gap: 12px;
  min-width: 0;
  align-items: start;
`
