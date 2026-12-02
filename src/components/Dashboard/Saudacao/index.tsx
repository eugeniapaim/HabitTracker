import * as S from './styles'

const Saudacao = () => (
  <S.Greeting>
    <h1>Olá, Rio</h1>
    <p>
      Como estão seus hábitos hoje? ·{' '}
      {new Date().toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: '2-digit',
        month: 'long'
      })}
    </p>
  </S.Greeting>
)

export default Saudacao
