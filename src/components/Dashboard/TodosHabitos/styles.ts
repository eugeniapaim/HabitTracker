import styled from 'styled-components'
import { Card } from '../sharedStyles'

export { CardHeading, RoundArrow } from '../sharedStyles'

export const HabitsCard = styled(Card)`
  height: auto;
  min-height: 220px;
  overflow: visible;
`

export const HabitList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
`

export const Pagination = styled.nav`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 12px;
  color: #7b817d;
  font-size: 11px;

  button {
    border: 0;
    border-radius: 14px;
    background: #f1f4f1;
    padding: 7px 10px;
    color: #333;
    font-size: 10px;
    cursor: pointer;

    &:disabled {
      color: #a7aca8;
      cursor: not-allowed;
    }
  }
`

export const Habit = styled.div`
  min-height: 48px;
  border-radius: 24px;
  background: #f1f4f1;
  display: flex;
  align-items: center;
  padding: 8px 10px;
  gap: 9px;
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
    font-size: 10px;
    color: #7b817d;
    font-weight: 500;
  }
`

export const HabitActions = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`

export const CompletionCheckbox = styled.input.attrs({ type: 'checkbox' })<{
  $color: string
}>`
  appearance: none;
  width: 20px;
  height: 20px;
  border: 1.5px solid ${({ $color }) => $color};
  border-radius: 50%;
  flex-shrink: 0;
  background: #fff;
  cursor: pointer;
  display: grid;
  place-content: center;

  &::after {
    content: '✓';
    color: #fff;
    font-size: 12px;
    transform: scale(0);
  }

  &:checked {
    background: ${({ $color }) => $color};
  }

  &:checked::after {
    transform: scale(1);
  }
`

export const HabitStreak = styled.span`
  display: block;
  color: #5f665f;
  font-size: 9px;
  margin-top: 1px;
`

export const MenuWrapper = styled.div`
  position: relative;
`

export const MenuTrigger = styled.button`
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 50%;
  background: #fff;
  color: #333;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
`

export const HabitMenu = styled.div<{ $top: number; $left: number }>`
  position: fixed;
  top: ${({ $top }) => $top}px;
  left: ${({ $left }) => $left}px;
  z-index: 10;
  width: 116px;
  padding: 5px;
  border: 1px solid #e4e8e5;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 8px 20px rgb(51 51 51 / 14%);

  button {
    width: 100%;
    border: 0;
    border-radius: 7px;
    background: transparent;
    padding: 8px 9px;
    color: #333;
    font-size: 11px;
    text-align: left;
    cursor: pointer;

    &:hover,
    &:focus-visible {
      background: #f1f4f1;
      outline: none;
    }
  }
`

export const DeleteMenuItem = styled.button`
  color: #d92d20 !important;

  &:hover,
  &:focus-visible {
    background: #fff1f0 !important;
  }
`

export const HabitControls = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 12px;

  label {
    min-width: 0;
    flex: 1;
  }

  select {
    min-width: 0;
    width: 100%;
    border: 0;
    border-radius: 14px;
    background: #f1f4f1;
    padding: 8px 10px;
    color: #333;
    font-size: 10px;
  }

  @media (max-width: 380px) {
    flex-direction: column;
  }
`

export const EmptyState = styled.p`
  padding: 16px 8px;
  color: #7b817d;
  font-size: 12px;
`

export const ConfirmOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 30;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgb(17 17 17 / 45%);
`

export const ConfirmDialog = styled.div`
  width: min(100%, 420px);
  border-radius: 20px;
  background: #fff;
  box-sizing: border-box;
  padding: 24px;
  box-shadow: 0 16px 48px rgb(0 0 0 / 18%);
  text-align: center;

  h2 {
    margin: 12px 0 8px;
    font-size: 20px;
  }

  p {
    margin: 0;
    color: #6b716d;
    font-size: 13px !important;
    line-height: 1.5;
  }
`

export const ConfirmIcon = styled.div`
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  margin: 0 auto;
  border-radius: 50%;
  background: #fee4e2;
  color: #d92d20;
  font-size: 24px;
  font-weight: 700;
`

export const ConfirmActions = styled.div`
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 20px;

  button {
    min-height: 40px;
    padding: 0 16px;
    border: 0;
    border-radius: 20px;
    background: #edf1ed;
    color: #171a17;
    font-weight: 600;
    cursor: pointer;
  }

  @media (max-width: 380px) {
    flex-direction: column;

    button {
      width: 100%;
    }
  }
`

export const DangerButton = styled.button`
  background: #d92d20 !important;
  color: #fff !important;
`
