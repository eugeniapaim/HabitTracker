import styled from 'styled-components'
import { Card } from '../sharedStyles'

export { CardHeading, RoundArrow } from '../sharedStyles'

export const CalendarCard = styled(Card)`
  min-height: 260px;

  @media (max-width: 720px) {
    min-height: 250px;
  }
`

export const MonthNavigation = styled.div`
  display: flex;
  gap: 4px;

  button {
    border: 0;
    background: #f4f6f4;
    border-radius: 50%;
    width: 20px;
    height: 20px;
    font-size: 15px;
    line-height: 18px;
    cursor: pointer;
  }
`

export const Weekdays = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  margin: 13px 0 5px;
  color: #8a908c;
  font-size: 7px;
`

export const CalendarGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 5px 7px;
`

export const Day = styled.button<{
  $today: boolean
  $selected: boolean
  $intensity: number
}>`
  padding: 0;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 8px;
  margin: auto;
  cursor: pointer;
  border: ${({ $today, $selected }) =>
    $today || $selected ? '1px solid #101111' : '1px solid transparent'};
  background: ${({ $intensity }) =>
    ['#f7f8f7', '#d9ed61', '#b9db55', '#121313'][$intensity]};
  color: ${({ $intensity }) => ($intensity === 3 ? '#fff' : '#4f5952')};

  &:focus-visible {
    outline: 2px solid #647c27;
    outline-offset: 2px;
  }
`

export const CalendarLegend = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
  margin-top: 8px;
  color: #848b86;
  font-size: 7px;

  i {
    width: 7px;
    height: 7px;
    border-radius: 50%;
  }

  .muted {
    background: #e5e8e5;
  }

  .low {
    background: #d9ed61;
  }

  .medium {
    background: #b9db55;
  }

  .high {
    background: #121313;
  }
`

export const SelectedDay = styled.div`
  border-top: 1px solid #eef0ee;
  margin-top: 9px;
  padding-top: 8px;
  color: #7b817d;
  font-size: 10px;

  strong {
    display: block;
    color: #272b28;
    font-size: 17px;
    margin-bottom: 4px;
  }

  ul {
    margin: 0;
    padding-left: 14px;
  }

  li + li {
    margin-top: 2px;
  }

  li {
    color: #272b28;
    font-size: 14px;
    line-height: 1.3;
  }
`
