import * as S from './styles'

const SequenciaHabitos = () => (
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
          Ir a academia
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
      Novo hábito <b>+</b>
    </S.DarkButton>
  </S.StreakCard>
)

export default SequenciaHabitos
