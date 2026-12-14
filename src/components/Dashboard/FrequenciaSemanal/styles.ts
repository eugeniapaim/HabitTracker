import styled from 'styled-components'
import { Card } from '../sharedStyles'

export { CardHeading, RoundArrow } from '../sharedStyles'

export const FrequencyCard = styled(Card)`
  height: 260px;
  min-height: 260px;
  box-sizing: border-box;
  align-self: start;
`

export const Chart = styled.div`
  height: 145px;
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  padding: 18px 0 0;
  gap: 5px;
`

export const BarWrapper = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  position: relative;
  flex: 1;

  span {
    font-size: 7px;
    color: #7b817d;
    margin-top: 7px;
  }

  b {
    font-size: 8px;
    color: #7b817d;
    margin-bottom: 3px;
  }
`

export const Bar = styled.div<{ $height: number; $active: boolean }>`
  width: 100%;
  height: ${({ $height }) => `${$height}px`};
  min-height: 4px;
  border-radius: 8px;
  background: ${({ $active }) => ($active ? '#171817' : '#cce460')};
  ${({ $height }) =>
    $height === 0
      ? 'background:repeating-linear-gradient(135deg,#e2e8e3 0 3px,#f7f9f7 3px 6px);'
      : ''}
`
