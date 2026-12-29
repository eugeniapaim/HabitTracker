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

  select {
    min-height: 42px;
    min-width: 170px;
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

export const ChartCard = styled(Card)`
  min-height: 290px;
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
`

export const FrequencyChart = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 8px;
  min-height: 190px;
  align-items: end;
`

export const FrequencyColumn = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;

  strong {
    font-size: 11px;
  }

  span {
    color: #707770;
    font-size: 9px;
  }
`

export const FrequencyBar = styled.div<{
  $height: number
  $highlight: boolean
}>`
  width: min(34px, 70%);
  height: ${({ $height }) => `${Math.max($height, 3)}px`};
  border-radius: 8px 8px 4px 4px;
  background: ${({ $highlight }) => ($highlight ? '#d9ed61' : '#e4e9e5')};
`

export const Legend = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 14px;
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
    border-radius: 3px;
    background: #d9ed61;
  }
`

export const EvolutionChart = styled.div`
  height: 190px;
  display: flex;
  align-items: end;
  gap: 3px;
  padding-top: 12px;
  border-bottom: 1px solid #dce2dc;
  overflow-x: auto;
`

export const EvolutionBar = styled.div<{
  $height: number
  $today: boolean
}>`
  flex: 1 0 5px;
  min-width: 5px;
  max-width: 22px;
  height: ${({ $height }) => `${Math.max($height, 2)}px`};
  border-radius: 4px 4px 0 0;
  background: ${({ $today }) => ($today ? '#111111' : '#d9ed61')};

  &:focus-visible {
    outline: 2px solid #647c27;
  }
`

export const EvolutionLabels = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
  color: #707770;
  font-size: 9px;
`

export const HabitPerformanceCard = styled(Card)`
  grid-column: 1 / -1;
`

export const HabitPerformanceList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`

export const HabitPerformanceRow = styled.div`
  display: grid;
  grid-template-columns: minmax(130px, 1fr) minmax(160px, 2fr) 70px;
  gap: 12px;
  align-items: center;
  border-radius: 14px;
  background: #f1f4f1;
  padding: 10px 12px;

  strong {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12px;
  }

  @media (max-width: 520px) {
    grid-template-columns: 1fr 58px;

    strong {
      grid-column: 1 / -1;
    }
  }
`

export const HabitProgress = styled.div`
  height: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: #dfe4df;
`

export const HabitProgressValue = styled.div<{
  $percentage: number
  $color: string
}>`
  width: ${({ $percentage }) => `${$percentage}%`};
  height: 100%;
  border-radius: inherit;
  background: ${({ $color }) => $color};
`

export const HabitValue = styled.span`
  color: #707770;
  font-size: 10px;
  text-align: right;
`

export const EmptyState = styled.p`
  min-height: 160px;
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
