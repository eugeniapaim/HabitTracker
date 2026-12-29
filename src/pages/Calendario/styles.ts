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
`

export const Content = styled.div`
  display: grid;
  grid-template-columns: minmax(420px, 1.25fr) minmax(300px, 0.75fr);
  gap: 14px;
  align-items: start;

  @media (max-width: 980px) {
    grid-template-columns: 1fr;
  }
`

export const CalendarCard = styled(Card)`
  padding: clamp(16px, 2vw, 24px);
`

export const CalendarHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  h2 {
    font-size: 18px;
    text-transform: capitalize;
  }

  div {
    display: flex;
    gap: 6px;
  }

  button {
    width: 36px;
    height: 36px;
    border: 0;
    border-radius: 50%;
    background: #f1f4f1;
    color: #171a17;
    font-size: 20px;
    cursor: pointer;

    &:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }
  }
`

export const Weekdays = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 6px;
  margin: 18px 0 8px;
  color: #7b817d;
  font-size: 11px;
  text-align: center;
`

export const CalendarGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 7px;

  @media (max-width: 520px) {
    gap: 4px;
  }
`

export const Day = styled.button<{
  $today: boolean
  $selected: boolean
  $future: boolean
  $status: 'none' | 'partial' | 'complete'
}>`
  aspect-ratio: 1;
  min-width: 0;
  border: ${({ $today, $selected }) =>
    $today || $selected ? '2px solid #111111' : '1px solid transparent'};
  border-radius: 13px;
  background: ${({ $status }) =>
    $status === 'complete'
      ? '#d9ed61'
      : $status === 'partial'
      ? '#eef3cf'
      : '#f1f4f1'};
  color: #242824;
  font: inherit;
  font-size: clamp(11px, 1.4vw, 14px);
  cursor: ${({ $future }) => ($future ? 'not-allowed' : 'pointer')};
  opacity: ${({ $future }) => ($future ? 0.42 : 1)};

  &:focus-visible {
    outline: 2px solid #647c27;
    outline-offset: 2px;
  }
`

export const Legend = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 16px;
  color: #707770;
  font-size: 11px;

  span {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  i {
    width: 12px;
    height: 12px;
    border-radius: 4px;
  }

  .none {
    background: #f1f4f1;
  }

  .partial {
    background: #eef3cf;
  }

  .complete {
    background: #d9ed61;
  }
`

export const SummaryCard = styled(Card)`
  padding: clamp(16px, 2vw, 24px);
`

export const SummaryHeader = styled.div`
  padding-bottom: 14px;
  border-bottom: 1px solid #eef0ee;

  h2 {
    font-size: 18px;
    text-transform: capitalize;
  }

  span {
    display: block;
    margin-top: 4px;
    color: #707770;
    font-size: 11px;
  }
`

export const SummaryMetrics = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin: 16px 0;

  div {
    border-radius: 12px;
    background: #f1f4f1;
    padding: 12px 8px;
    text-align: center;
  }

  strong,
  span {
    display: block;
  }

  strong {
    font-size: 20px;
  }

  span {
    margin-top: 3px;
    color: #707770;
    font-size: 9px;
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
  min-height: 56px;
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
  padding: 24px 8px;
  color: #707770;
  font-size: 12px;
  text-align: center;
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
