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
  align-items: flex-end;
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

  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    color: #707770;
    font-size: 10px;
  }

  input {
    min-height: 42px;
    border: 1px solid #dce2dc;
    border-radius: 12px;
    background: #fff;
    padding: 0 12px;
    color: #171a17;
    font: inherit;
  }

  @media (max-width: 720px) {
    align-items: stretch;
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

  strong,
  small {
    display: block;
  }

  strong {
    font-size: 20px;
  }

  small {
    margin-top: 2px;
    color: #707770;
    font-size: 11px;
  }
`

export const ProgressCard = styled(Card)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 18px;
  align-items: center;

  h2 {
    font-size: 17px;
  }

  p {
    margin-top: 5px;
    color: #707770;
    font-size: 12px;
  }

  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }
`

export const ProgressBar = styled.div`
  height: 10px;
  margin-top: 14px;
  overflow: hidden;
  border-radius: 999px;
  background: #e4e9e5;
`

export const ProgressValue = styled.div<{ $percentage: number }>`
  width: ${({ $percentage }) => `${$percentage}%`};
  min-width: ${({ $percentage }) => ($percentage > 0 ? '8px' : '0')};
  height: 100%;
  border-radius: inherit;
  background: #d9ed61;
  transition: width 0.2s ease;
`

export const ProgressPercent = styled.strong`
  font-size: 28px;
`

export const Content = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  align-items: start;

  @media (max-width: 980px) {
    grid-template-columns: 1fr;
  }
`

export const ListCard = styled(Card)`
  min-height: 220px;
`

export const ListHeading = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;

  h2 {
    font-size: 17px;
  }

  span {
    color: #707770;
    font-size: 11px;
  }
`

export const HabitList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

export const HabitRow = styled.label<{ $color: string }>`
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 58px;
  border-radius: 14px;
  background: #f1f4f1;
  padding: 10px 12px;
  cursor: pointer;

  input {
    appearance: none;
    width: 22px;
    height: 22px;
    flex-shrink: 0;
    border: 1.5px solid ${({ $color }) => $color};
    border-radius: 50%;
    background: #fff;
    display: grid;
    place-content: center;

    &::after {
      content: '✓';
      color: #fff;
      font-size: 13px;
      transform: scale(0);
    }

    &:checked {
      background: ${({ $color }) => $color};
    }

    &:checked::after {
      transform: scale(1);
    }
  }

  div {
    min-width: 0;
  }

  strong,
  span {
    display: block;
  }

  strong {
    font-size: 13px;
  }

  span {
    margin-top: 2px;
    color: #707770;
    font-size: 10px;
  }
`

export const EmptyState = styled.p`
  padding: 22px 8px;
  color: #707770;
  font-size: 12px;
  text-align: center;
`

export const HistoryCard = styled(Card)`
  grid-column: 1 / -1;
`

export const HistoryHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;

  h2 {
    font-size: 17px;
  }

  button {
    border: 0;
    border-radius: 18px;
    background: #111111;
    padding: 9px 14px;
    color: #fff;
    font: inherit;
    font-size: 11px;
    cursor: pointer;
  }
`

export const HistoryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 8px;

  @media (max-width: 520px) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
`

export const HistoryDay = styled.div`
  border-radius: 12px;
  background: #f1f4f1;
  padding: 10px 6px;
  text-align: center;

  strong,
  span {
    display: block;
  }

  strong {
    font-size: 16px;
  }

  span {
    margin-top: 3px;
    color: #707770;
    font-size: 9px;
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
