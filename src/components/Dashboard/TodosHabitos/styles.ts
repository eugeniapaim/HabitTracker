import styled from 'styled-components'
import { Card } from '../sharedStyles'

export { CardHeading, RoundArrow } from '../sharedStyles'

export const HabitsCard = styled(Card)`
  height: auto;
  min-height: 220px;
`

export const HabitList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
`

export const Habit = styled.div`
  height: auto;
  border-radius: 16em;
  background: #f1f4f1;
  display: flex;
  align-items: center;
  padding: 8px 12px 8px 8px;
  gap: 7px;
`

export const Check = styled.input.attrs({ type: 'checkbox' })`
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: grid;
  border: 1px solid #111;
  background: #fff;
  color: #fff;
  cursor: pointer;
  flex-shrink: 0;
  place-content: center;

  &::after {
    content: '✓';
    font-size: 12px;
    transform: scale(0);
  }

  &:checked {
    background: #111;
  }

  &:checked::after {
    transform: scale(1);
  }

  &:focus-visible {
    outline: 2px solid #111;
    outline-offset: 2px;
  }
`

export const HabitInfo = styled.div`
  min-width: 0;
  flex: 1;

  strong,
  span {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  strong {
    font-size: 14px;
  }

  span {
    font-size: 6px;
    color: #7b817d;
    font-weight: 500;
  }
`

export const MiniWeek = styled.div`
  display: flex;
  gap: 3px;

  i {
    width: 3px;
    height: 13px;
    border-radius: 2px;
    background: #cbd2cc;
  }

  .filled {
    background: #131514;
  }
`

export const Streak = styled.span`
  font-size: 7px;
  white-space: nowrap;
`
