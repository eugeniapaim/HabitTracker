import * as S from './styles'

const weekdays = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
const frequency = [2, 3, 3, 3, 1, 0, 0]

const FrequenciaSemanal = () => (
  <S.FrequencyCard>
    <S.CardHeading>
      <div>
        <h2>Frequência semanal</h2>
        <span>Conclusões por dia</span>
      </div>
      <S.RoundArrow aria-label="Ver frequência">↗</S.RoundArrow>
    </S.CardHeading>
    <S.Chart>
      {frequency.map((height, index) => (
        <S.BarWrapper key={index}>
          {index === 4 && <b>50%</b>}
          <S.Bar $height={height} $active={index === 4} />
          <span>{weekdays[index]}</span>
        </S.BarWrapper>
      ))}
    </S.Chart>
  </S.FrequencyCard>
)

export default FrequenciaSemanal
