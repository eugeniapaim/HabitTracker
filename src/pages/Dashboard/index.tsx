import * as S from '../../components/Dashboard/styles'
import Calendario from '../../components/Dashboard/Calendario'
import Conclusao from '../../components/Dashboard/Conclusao'
import FrequenciaSemanal from '../../components/Dashboard/FrequenciaSemanal'
import Saudacao from '../../components/Dashboard/Saudacao'
import SequenciaHabitos from '../../components/Dashboard/SequenciaHabitos'
import TodosHabitos from '../../components/Dashboard/TodosHabitos'

const Dashboard = () => (
  <S.Dashboard>
    <Saudacao />
    <S.TopCards>
      <SequenciaHabitos />
      <Calendario />
    </S.TopCards>
    <S.BottomCards>
      <Conclusao />
      <FrequenciaSemanal />
      <TodosHabitos />
    </S.BottomCards>
  </S.Dashboard>
)

export default Dashboard
