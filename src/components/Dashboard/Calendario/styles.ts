import styled from 'styled-components'
import { Card } from '../sharedStyles'

export { CardHeading, RoundArrow } from '../sharedStyles'

export const CalendarCard = styled(Card)`
  height: 260px;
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

export const Day = styled.span<{ $day: number }>`
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 8px;
  margin: auto;
  background: ${({ $day }) =>
    [$day % 3 === 1 ? '#bada54' : '', $day % 3 === 2 ? '#121313' : ''][0] ||
    '#f7f8f7'};
  color: ${({ $day }) => ($day % 3 === 2 ? '#fff' : '#4f5952')};
  border: ${({ $day }) => ($day === 25 ? '1px solid #101111' : '0')};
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
