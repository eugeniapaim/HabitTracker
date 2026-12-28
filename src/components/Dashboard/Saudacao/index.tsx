import * as S from './styles'
import { useAppSelector } from '../../../store/hooks'

const Saudacao = () => {
  const name = useAppSelector((state) => state.profile.name)

  return (
    <S.Greeting>
      <h1>Olá, {name}</h1>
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
}

export default Saudacao
