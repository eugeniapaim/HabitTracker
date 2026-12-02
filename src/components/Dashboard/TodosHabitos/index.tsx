import * as S from './styles'

const activities = [
  ['Correr 2 km', 'Seg, Qua, Sex Â· 3x por semana', '12 dias', 'green'],
  ['Estudar italiano', 'Todos os dias Â· 7x por semana', '28 dias', 'dark'],
  ['Ler 20 pÃ¡ginas', 'Seg a Sex Â· 5x por semana', '3 dias', 'light'],
  ['Comer legumes', 'Todos os dias Â· 7x por semana', '9 dias', 'dark'],
  ['Ir Ã  academia', 'Ter, Qui, SÃ¡b Â· 3x por semana', '5 dias', 'light']
]

const TodosHabitos = () => (
  <S.HabitsCard>
    <S.CardHeading>
      <div>
        <h2>Todos os hábitos</h2>
        <span>Marque os de hoje e acompanhe a semana (D–S)</span>
      </div>
      <S.RoundArrow aria-label="Ver hábitos">→</S.RoundArrow>
    </S.CardHeading>
    <S.HabitList>
      {activities.map(([name, schedule, streak, tone], index) => (
        <S.Habit key={name}>
          <S.Check $done={tone === 'dark'}>
            {tone === 'dark' ? 'âœ“' : ''}
          </S.Check>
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
            {index === 0 ? 'â†—' : 'â™¨'} {streak}
          </S.Streak>
        </S.Habit>
      ))}
    </S.HabitList>
  </S.HabitsCard>
)

export default TodosHabitos
