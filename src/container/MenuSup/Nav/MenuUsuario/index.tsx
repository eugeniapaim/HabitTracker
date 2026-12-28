import NovoHabito from '../../../../components/BotoesMenuUser/NovoHabito'
import BotaoNotificacao from '../../../../components/BotoesMenuUser/Notificacoes'
import Avatar from '../../../../components/BotoesMenuUser/Usuario'
import { Botao, WrapperBotoes } from './styles'
import { useAppSelector } from '../../../../store/hooks'

const MenuUsuario = () => {
  const name = useAppSelector((state) => state.profile.name)

  return (
    <WrapperBotoes>
      <Botao>
        <NovoHabito />
      </Botao>
      <Botao>
        <BotaoNotificacao />
      </Botao>
      <Botao>
        <Avatar nome={name} />
      </Botao>
    </WrapperBotoes>
  )
}

export default MenuUsuario
