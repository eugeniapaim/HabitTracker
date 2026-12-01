import * as S from './styles'

const activities = [
  ['Correr 2 km', 'Seg, Qua, Sex · 3x por semana', '12 dias', 'green'],
  ['Estudar italiano', 'Todos os dias · 7x por semana', '28 dias', 'dark'],
  ['Ler 20 páginas', 'Seg a Sex · 5x por semana', '3 dias', 'light'],
  ['Comer legumes', 'Todos os dias · 7x por semana', '9 dias', 'dark'],
  ['Ir à academia', 'Ter, Qui, Sáb · 3x por semana', '5 dias', 'light']
]

const calendarDays = Array.from({ length: 31 }, (_, index) => index + 1)

const Dashboard = () => {
  return (
    <S.Dashboard>
      <S.Greeting>
        <h1>Olá, Rio</h1>
        <p>Como estão seus hábitos hoje? · Quarta, 25 de novembro</p>
      </S.Greeting>

      <S.TopCards>
        <S.StreakCard>
          <S.CardHeading>
            <div>
              <h2>Sequência de hábitos</h2>
              <span>Dias seguidos sem falhar</span>
            </div>
            <S.RoundArrow aria-label="Ver sequência">↗</S.RoundArrow>
          </S.CardHeading>
          <S.StreakContent>
            <S.StreakLegend>
              <span>
                <i className="blue" />
                Correr 2 km
              </span>
              <span>
                <i className="purple" />
                Estudar italiano
              </span>
              <span>
                <i className="cyan" />
                Ir à academia
              </span>
              <S.Record>↗ Recorde: 28 dias</S.Record>
            </S.StreakLegend>
            <S.Bubbles>
              <S.Bubble className="yellow">12 dias</S.Bubble>
              <S.Bubble className="purple">28 dias</S.Bubble>
              <S.Bubble className="cyan">5 dias</S.Bubble>
            </S.Bubbles>
          </S.StreakContent>
          <S.DarkButton>
            Novo hábito <b>＋</b>
          </S.DarkButton>
        </S.StreakCard>

        <S.CalendarCard>
          <S.CardHeading>
            <div>
              <h2>Calendário de atividades</h2>
              <span>Novembro de 2026</span>
            </div>
            <S.RoundArrow aria-label="Ver calendário">↗</S.RoundArrow>
          </S.CardHeading>
          <S.Weekdays>
            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((day, index) => (
              <span key={`${day}-${index}`}>{day}</span>
            ))}
          </S.Weekdays>
          <S.CalendarGrid>
            {calendarDays.map((day) => (
              <S.Day key={day} $day={day}>
                {day}
              </S.Day>
            ))}
          </S.CalendarGrid>
          <S.CalendarLegend>
            <span>
              <i className="muted" />
              Menos
            </span>
            <i className="low" />
            <i className="medium" />
            <i className="high" />
            <span>Mais</span>
          </S.CalendarLegend>
        </S.CalendarCard>
      </S.TopCards>

      <S.BottomCards>
        <S.CompletionCard>
          <S.CardHeading>
            <div>
              <h2>Conclusão</h2>
              <span>Percentual de hoje</span>
            </div>
            <S.RoundArrow aria-label="Ver conclusão">↗</S.RoundArrow>
          </S.CardHeading>
          <S.ProgressRing>
            <strong>50%</strong>
            <span>Hoje</span>
            <small>2 de 4 hábitos</small>
          </S.ProgressRing>
          <S.Metrics>
            <span>
              Média semanal <b>80%</b>
            </span>
            <span>
              Semana passada <b>71%</b>
            </span>
            <span>
              Esta semana <b>78%</b>
            </span>
          </S.Metrics>
        </S.CompletionCard>

        <S.FrequencyCard>
          <S.CardHeading>
            <div>
              <h2>Frequência semanal</h2>
              <span>Conclusões por dia</span>
            </div>
            <S.RoundArrow aria-label="Ver frequência">↗</S.RoundArrow>
          </S.CardHeading>
          <S.Chart>
            {[2, 3, 3, 3, 1, 0, 0].map((height, index) => (
              <S.BarWrapper key={index}>
                <S.Bar $height={height} $active={index === 4} />
                {index === 4 && <b>50%</b>}
                <span>{['D', 'S', 'T', 'Q', 'Q', 'S', 'S'][index]}</span>
              </S.BarWrapper>
            ))}
          </S.Chart>
        </S.FrequencyCard>

        <S.HabitsCard>
          <S.CardHeading>
            <div>
              <h2>Todos os hábitos</h2>
              <span>Marque os de hoje e acompanhe a semana (D–S)</span>
            </div>
            <S.RoundArrow aria-label="Ver hábitos">↗</S.RoundArrow>
          </S.CardHeading>
          <S.HabitList>
            {activities.map(([name, schedule, streak, tone], index) => (
              <S.Habit key={name}>
                <S.Check $done={tone === 'dark'}>
                  {tone === 'dark' ? '✓' : ''}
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
                  {index === 0 ? '↗' : '♨'} {streak}
                </S.Streak>
              </S.Habit>
            ))}
          </S.HabitList>
        </S.HabitsCard>
      </S.BottomCards>
    </S.Dashboard>
  )
}

export default Dashboard
