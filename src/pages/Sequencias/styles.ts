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

export const Metrics = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;

  @media (max-width: 980px) {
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
  min-height: 88px;
  padding: 14px;

  span {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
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
    font-size: 10px;
  }
`

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  align-items: start;

  @media (max-width: 980px) {
    grid-template-columns: 1fr;
  }
`

export const CardPanel = styled(Card)`
  min-height: 260px;
`

export const CardHeading = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;

  h2 {
    font-size: 17px;
  }

  span {
    display: block;
    margin-top: 3px;
    color: #707770;
    font-size: 10px;
  }

  strong {
    color: #647c27;
    font-size: 12px;
  }
`

export const Timeline = styled.div`
  display: grid;
  grid-template-columns: repeat(14, minmax(36px, 1fr));
  gap: 7px;
  overflow-x: auto;
  padding: 4px 2px 10px;
`

export const TimelineDay = styled.div<{
  $state: 'complete' | 'partial' | 'missed'
}>`
  min-width: 36px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;

  i {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: ${({ $state }) =>
      $state === 'complete'
        ? '#d9ed61'
        : $state === 'partial'
        ? '#b9dce2'
        : '#e4e9e5'};
    border: 2px solid
      ${({ $state }) => ($state === 'missed' ? '#cbd1cc' : 'transparent')};
  }

  strong,
  span {
    font-size: 9px;
  }

  strong {
    color: #333;
  }

  span {
    color: #707770;
  }
`

export const Legend = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 12px;
  color: #707770;
  font-size: 10px;

  span {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  i {
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }

  .complete {
    background: #d9ed61;
  }

  .partial {
    background: #b9dce2;
  }

  .missed {
    background: #e4e9e5;
  }
`

export const Evolution = styled.div`
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 12px;
  align-items: center;
  margin-top: 24px;

  strong {
    font-size: 28px;
  }
`

export const EvolutionBar = styled.div`
  height: 10px;
  overflow: hidden;
  border-radius: 999px;
  background: #e4e9e5;
`

export const EvolutionValue = styled.div<{ $percentage: number }>`
  width: ${({ $percentage }) => `${$percentage}%`};
  min-width: ${({ $percentage }) => ($percentage > 0 ? '8px' : '0')};
  height: 100%;
  background: #d9ed61;
`

export const HabitList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`

export const HabitRow = styled.div`
  display: grid;
  grid-template-columns: minmax(130px, 1fr) repeat(2, 90px);
  gap: 12px;
  align-items: center;
  border-radius: 14px;
  background: #f1f4f1;
  padding: 11px 12px;

  @media (max-width: 520px) {
    grid-template-columns: 1fr 68px 68px;
  }
`

export const HabitName = styled.div<{ $color: string }>`
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;

  i {
    width: 10px;
    height: 10px;
    flex-shrink: 0;
    border-radius: 50%;
    background: ${({ $color }) => $color};
  }

  strong,
  span {
    display: block;
  }

  strong {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12px;
  }

  span {
    margin-top: 2px;
    color: #707770;
    font-size: 9px;
  }
`

export const StreakValue = styled.div`
  text-align: center;

  strong,
  span {
    display: block;
  }

  strong {
    font-size: 16px;
  }

  span {
    color: #707770;
    font-size: 9px;
  }
`

export const RecordsCard = styled(Card)`
  grid-column: 1 / -1;
`

export const RecordList = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
`

export const RecordItem = styled.div<{ $color: string }>`
  border-radius: 14px;
  background: #f1f4f1;
  padding: 14px;

  i {
    display: block;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: ${({ $color }) => $color};
  }

  strong,
  span {
    display: block;
  }

  strong {
    margin-top: 10px;
    font-size: 13px;
  }

  span {
    margin-top: 3px;
    color: #707770;
    font-size: 10px;
  }
`

export const EmptyState = styled.p`
  min-height: 150px;
  display: grid;
  place-items: center;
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
