import styled from 'styled-components'
import { Card } from '../../components/Dashboard/sharedStyles'

export const Page = styled.section`
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  padding: 4px 0 24px;
`

export const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 4px;

  h1 {
    font-size: clamp(24px, 3vw, 34px);
    font-weight: 800;
  }

  p {
    margin-top: 5px;
    color: #6f756f;
    font-size: 13px;
    line-height: 1.5;
  }

  @media (max-width: 720px) {
    align-items: flex-start;
    flex-direction: column;
  }
`

export const Metrics = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;

  @media (max-width: 720px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 380px) {
    grid-template-columns: 1fr;
  }
`

export const MetricCard = styled(Card)<{ $accent?: string }>`
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 82px;
  padding: 14px;
  overflow: visible;

  span {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    border-radius: 50%;
    background: ${({ $accent }) => $accent ?? '#edf1ed'};
    color: #171a17;
    font-size: 14px;
    font-weight: 800;
  }

  div {
    min-width: 0;
  }

  strong,
  small {
    display: block;
  }

  strong {
    font-size: 20px;
    font-weight: 800;
  }

  small {
    margin-top: 2px;
    color: #707770;
    font-size: 11px;
  }
`

export const Controls = styled(Card)`
  display: grid;
  grid-template-columns: minmax(220px, 1.5fr) repeat(3, minmax(130px, 1fr));
  gap: 10px;

  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    color: #707770;
    font-size: 10px;
  }

  input,
  select {
    width: 100%;
    min-height: 42px;
    border: 1px solid #dce2dc;
    border-radius: 12px;
    background: #f1f4f1;
    padding: 0 12px;
    color: #171a17;
    font: inherit;
  }

  input::placeholder {
    color: #8b918b;
  }

  @media (max-width: 980px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }
`

export const ListCard = styled(Card)`
  min-height: 260px;
  overflow: visible;
`

export const ListHeading = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 4px;

  h2 {
    font-size: 17px;
  }

  span {
    color: #7b817d;
    font-size: 11px;
  }
`

export const StatusMessage = styled(Card)`
  min-height: 180px;
  display: grid;
  place-items: center;
  color: #707770;
  text-align: center;

  &[data-error='true'] {
    color: #9e3527;
  }
`
