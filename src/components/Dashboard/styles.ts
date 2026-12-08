import styled from 'styled-components'

export const Dashboard = styled.section`
  color: #111;
  min-width: 0;

  span,
  p {
    font-size: 12px !important;
  }
`
export const Greeting = styled.header`
  margin: 0 0 14px;
  padding-top: 16px;
  h1 {
    font-size: 25px;
    letter-spacing: -1px;
    line-height: 1.05;
  }
  p {
    color: #747b76;
    font-size: 12px;
    font-weight: 500;
    margin-top: 3px;
  }
`
export const TopCards = styled.div`
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  gap: 12px;
`
export const BottomCards = styled.div`
  display: grid;
  grid-template-columns: 0.85fr 0.85fr 1.3fr;
  gap: 12px;
  margin-top: 12px;
  align-items: start;
`
const Card = styled.article`
  background: #fff;
  border-radius: 17px;
  padding: 14px;
  min-width: 0;
  overflow: hidden;
`
export const StreakCard = styled(Card)`
  background: #dce9de;
  height: 300px;
  display: flex;
  flex-direction: column;
`
export const CalendarCard = styled(Card)`
  height: 260px;
`
export const CompletionCard = styled(Card)`
  height: auto;
  min-height: 220px;
`
export const FrequencyCard = styled(Card)`
  height: auto;
  min-height: 220px;
`
export const HabitsCard = styled(Card)`
  height: auto;
  min-height: 220px;
`
export const CardHeading = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  h2 {
    font-size: 17px;
    font-weight: 700;
  }
  span {
    display: block;
    color: #7b817d;
    font-size: 8px;
    font-weight: 500;
    margin-top: 2px;
  }
`
export const RoundArrow = styled.button`
  border: 0;
  background: #f4f6f4;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  font-size: 12px;
  cursor: pointer;
  line-height: 20px;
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
export const ProgressRing = styled.div`
  width: 90px;
  height: 90px;
  border-radius: 50%;
  margin: 25px auto 15px;
  background: conic-gradient(#111 0 180deg, #e4e9e5 180deg 360deg);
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
`
export const Bar = styled.div<{ $height: number; $active: boolean }>`
  width: 100%;
  height: ${({ $height }) => `${$height * 25 + 25}px`};
  border-radius: 8px;
  background: ${({ $active }) => ($active ? '#171817' : '#cce460')};
  ${({ $height }) =>
    $height === 0
      ? 'background:repeating-linear-gradient(135deg,#e2e8e3 0 3px,#f7f9f7 3px 6px);'
      : ''}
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
