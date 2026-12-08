import { ChangeEvent, useState } from 'react'
import * as S from './styles'

const activities = [
  {
    name: 'Correr 2 km',
    schedule: 'Seg, Qua, Sex · 3x por semana',
    streak: '12 dias',
    done: false
  },
  {
    name: 'Estudar italiano',
    schedule: 'Todos os dias · 7x por semana',
    streak: '28 dias',
    done: true
  },
  {
    name: 'Ler 20 páginas',
    schedule: 'Seg a Sex · 5x por semana',
    streak: '3 dias',
    done: false
  },
  {
    name: 'Comer legumes',
    schedule: 'Todos os dias · 7x por semana',
    streak: '9 dias',
    done: true
  },
  {
    name: 'Ir à academia',
    schedule: 'Ter, Qui, Sáb · 3x por semana',
    streak: '5 dias',
    done: false
  }
]

const TodosHabitos = () => {
  const [completedHabits, setCompletedHabits] = useState(
    () => new Set(activities.filter(({ done }) => done).map(({ name }) => name))
  )

  return (
    <S.HabitsCard>
      <S.CardHeading>
        <div>
          <h2>Todos os hábitos</h2>
          <span>Marque os de hoje e acompanhe a semana (D–S)</span>
        </div>
        <S.RoundArrow aria-label="Ver hábitos">→</S.RoundArrow>
      </S.CardHeading>
      <S.HabitList>
        {activities.map(({ name, schedule, streak }, index) => (
          <S.Habit key={name}>
            <S.Check
              aria-label={`Marcar ${name} como concluído`}
              checked={completedHabits.has(name)}
              onChange={(event: ChangeEvent<HTMLInputElement>) => {
                setCompletedHabits((current) => {
                  const updated = new Set(current)
                  if (event.target.checked) {
                    updated.add(name)
                  } else {
                    updated.delete(name)
                  }
                  return updated
                })
              }}
            />
            <S.HabitInfo>
              <strong>{name}</strong>
              <span>{schedule}</span>
            </S.HabitInfo>
            <S.MiniWeek>
              {[0, 1, 2, 3, 4].map((item) => (
                <i
                  className={item < (index % 3) + 2 ? 'filled' : ''}
                  key={item}
                />
              ))}
            </S.MiniWeek>
            <S.Streak>
              {index === 0 ? '1' : '🔥'} {streak}
            </S.Streak>
          </S.Habit>
        ))}
      </S.HabitList>
    </S.HabitsCard>
  )
}

export default TodosHabitos
