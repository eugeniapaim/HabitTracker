import styled from 'styled-components'

export * from '../styles'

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
