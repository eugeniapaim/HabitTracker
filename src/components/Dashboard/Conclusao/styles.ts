import styled from 'styled-components'
import { Card } from '../sharedStyles'

export { CardHeading, RoundArrow } from '../sharedStyles'

export const CompletionCard = styled(Card)`
  height: auto;
  min-height: 220px;
`

export const ProgressRing = styled.div<{ $percentage: number }>`
  width: 90px;
  height: 90px;
  border-radius: 50%;
  margin: 25px auto 15px;
  background: conic-gradient(
    #111 0 ${({ $percentage }) => `${$percentage}%`},
    #e4e9e5 ${({ $percentage }) => `${$percentage}%`} 100%
  );
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transform: rotate(-25deg);

  &:after {
    content: '';
    position: absolute;
    inset: 9px;
    background: #fff;
    border-radius: 50%;
  }

  & > * {
    position: relative;
    z-index: 1;
    transform: rotate(25deg);
  }

  strong {
    font-size: 21px;
    line-height: 1;
  }

  span {
    font-size: 8px;
    order: -1;
    color: #7b817d;
  }

  small {
    font-size: 7px;
    color: #7b817d;
    margin-top: 3px;
  }
`

export const Metrics = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 8px;
  color: #7b817d;
  padding: 0 0;

  span {
    display: flex;
    justify-content: space-between;
  }

  b {
    color: #111;
    font-size: 12px;
  }
`
