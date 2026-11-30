import NovoHabito from '../../../../components/BotoesMenuUser/NovoHabito'
import BotaoNotificacao from '../../../../components/BotoesMenuUser/Notificacoes'
import Avatar from '../../../../components/BotoesMenuUser/Usuario'
import { Container } from '../../../../styles'
import { Botao, WrapperBotoes } from './styles'

const MenuUsuario = () => {
  return (
    <WrapperBotoes>
      <Botao>
        <NovoHabito />
      </Botao>
      <Botao>
        <BotaoNotificacao />
      </Botao>
      <Botao>
        <Avatar nome="Rafael" />
      </Botao>
    </WrapperBotoes>
  )
}

export default MenuUsuario
