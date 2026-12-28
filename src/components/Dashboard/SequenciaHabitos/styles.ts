import styled from 'styled-components'
import { Card } from '../sharedStyles'

export { RoundArrow } from '../sharedStyles'

export const StreakCard = styled(Card)`
  background: #dce9de;
  height: 300px;
  display: flex;
  flex-direction: column;

  @media (max-width: 720px) {
    height: auto;
    min-height: 300px;
  }
`

export const StreakContent = styled.div`
  display: flex;
  align-items: center;
  height: 125px;
  position: relative;
`

export const StreakLegend = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 8px;
  font-weight: 500;
  position: relative;
  z-index: 2;

  span {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  i {
    width: 5px;
    height: 5px;
    border-radius: 50%;
  }

  .blue {
    background: #7ed8d4;
  }

  .purple {
    background: #a18ef4;
  }

  .cyan {
    background: #70d7e2;
  }
`

export const Record = styled.div`
  background: #fff;
  border-radius: 10px;
  padding: 4px 7px;
  font-size: 11px;
  margin-top: 0;
  white-space: nowrap;
`

export const Bubbles = styled.div`
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: min(100%, 220px);
  transform: translateX(-50%);

  @media (max-width: 380px) {
    width: 180px;
  }
`

export const Bubble = styled.div`
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: clamp(9px, 2.7vw, 12px);
  font-weight: 700;
  color: #111;
  white-space: nowrap;
  z-index: 1;

  &.yellow {
    background: #d9ed61;
    width: min(70px, 34%);
    aspect-ratio: 1;
    left: 0;
    top: 25%;
    box-shadow: 0 0 15px #d9ed61;
  }

  &.purple {
    background: #9582f5;
    width: min(130px, 59%);
    aspect-ratio: 1;
    left: 27%;
    top: 0;
    z-index: 2;
    box-shadow: 0 0 15px #9582f5;
  }

  &.cyan {
    background: #65d6e1;
    width: min(58px, 27%);
    aspect-ratio: 1;
    left: 67%;
    bottom: 0;
    z-index: 3;
    box-shadow: 0 0 15px #65d6e1;
  }
`

export const DarkButton = styled.button`
  border: 0;
  background: #101111;
  color: #fff;
  height: 40px;
  padding: 0 11px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
`

export const StreakHeader = styled.header`
  h2 {
    font-size: 17px;
    font-weight: 700;
  }

  p {
    margin-top: 2px;
    color: #7b817d;
    font-size: 12px;
    font-weight: 500;
  }
`

export const StreakHeadingRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
`

export const StreakVisualization = styled.div`
  position: relative;
  flex: 1;
  min-height: 112px;
`

export const StreakInfoActions = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-top: 8px;

  @media (max-width: 720px) {
    gap: 10px;
  }
`

export const StreakHabitList = styled.div`
  min-width: 0;
  flex: 1;
`

export const StreakActions = styled.div`
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
`
