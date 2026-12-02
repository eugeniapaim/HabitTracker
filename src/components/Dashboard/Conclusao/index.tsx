import * as S from './styles'

const Conclusao = () => (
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
)

export default Conclusao
