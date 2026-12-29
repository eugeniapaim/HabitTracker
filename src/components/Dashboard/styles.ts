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
  min-width: 0;
  gap: 12px;
  align-items: stretch;

  @media (max-width: 980px) {
    grid-template-columns: 1fr;
  }
`

export const LeftCards = styled.div`
  display: grid;
  grid-template-rows: 300px auto;
  gap: 12px;
  min-width: 0;
  align-self: start;

  @media (max-width: 980px) {
    grid-template-columns: minmax(0, 1fr);
  }

  @media (max-width: 720px) {
    grid-template-rows: auto auto;
  }
`

export const MetricsCards = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  min-width: 0;
  gap: 12px;
  align-items: stretch;

  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }
`

export const SideCards = styled.div`
  display: grid;
  grid-template-rows: auto auto;
  gap: 12px;
  min-width: 0;
  align-items: start;

  @media (max-width: 980px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: auto;
  }

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
`
