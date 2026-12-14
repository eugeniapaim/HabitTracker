import { useState } from 'react'
import { useAppSelector } from '../../../store/hooks'
import HabitForm from '../../HabitForm'
import {
  calculateBestStreak,
  calculateCurrentStreak
} from '../../../store/streaks'
import * as S from './styles'

const SequenciaHabitos = () => {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const habits = useAppSelector((state) => state.habits)
  const completions = useAppSelector((state) => state.completions)
  const streakHabits = habits
    .filter(({ status }) => status === 'active')
    .map((habit) => ({
      habit,
      current: calculateCurrentStreak(habit, completions),
      best: calculateBestStreak(habit, completions)
    }))
  const topRecord = streakHabits.reduce(
    (best, item) => Math.max(best, item.best),
    0
  )
  const activeHabits = streakHabits
    .sort((a, b) => b.current - a.current)
    .slice(0, 3)

  return (
    <>
      <S.StreakCard>
        <S.StreakHeadingRow>
          <S.StreakHeader>
            <h2>Sequência de hábitos</h2>
            <p>Dias seguidos sem falhar</p>
          </S.StreakHeader>
          <S.RoundArrow aria-label="Ver sequência">↗</S.RoundArrow>
        </S.StreakHeadingRow>

        <S.StreakVisualization>
          <S.Bubbles>
            {activeHabits.map(({ habit, current }, index) => (
              <S.Bubble
                key={habit.id}
                className={['yellow', 'purple', 'cyan'][index] ?? 'yellow'}
                title={habit.name}
              >
                {current} dias
              </S.Bubble>
            ))}
          </S.Bubbles>
        </S.StreakVisualization>

        <S.StreakInfoActions>
          <S.StreakHabitList>
            <S.StreakLegend>
              {activeHabits.map(({ habit, current }, index) => (
                <span key={habit.id}>
                  <i className={['blue', 'purple', 'cyan'][index] ?? 'blue'} />
                  {habit.name}: {current} dias
                </span>
              ))}
            </S.StreakLegend>
          </S.StreakHabitList>

          <S.StreakActions>
            <S.Record>↗ Recorde: {topRecord} dias</S.Record>
            <S.DarkButton type="button" onClick={() => setIsFormOpen(true)}>
              Novo hábito <b>+</b>
            </S.DarkButton>
          </S.StreakActions>
        </S.StreakInfoActions>
      </S.StreakCard>
      {isFormOpen && <HabitForm onClose={() => setIsFormOpen(false)} />}
    </>
  )
}

export default SequenciaHabitos
