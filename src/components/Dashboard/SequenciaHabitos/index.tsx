import * as S from './styles'

const SequenciaHabitos = () => (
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
        <S.Bubble className="yellow">12 dias</S.Bubble>
        <S.Bubble className="purple">28 dias</S.Bubble>
        <S.Bubble className="cyan">5 dias</S.Bubble>
      </S.Bubbles>
    </S.StreakVisualization>

    <S.StreakInfoActions>
      <S.StreakHabitList>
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
        </S.StreakLegend>
      </S.StreakHabitList>

      <S.StreakActions>
        <S.Record>↗ Recorde: 28 dias</S.Record>
        <S.DarkButton>
          Novo hábito <b>+</b>
        </S.DarkButton>
      </S.StreakActions>
    </S.StreakInfoActions>
  </S.StreakCard>
)

export default SequenciaHabitos
