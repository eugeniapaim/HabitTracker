import { useState } from 'react'
import * as S from '../../components/Dashboard/styles'
import Calendario from '../../components/Dashboard/Calendario'
import Conclusao from '../../components/Dashboard/Conclusao'
import FrequenciaSemanal from '../../components/Dashboard/FrequenciaSemanal'
import Saudacao from '../../components/Dashboard/Saudacao'
import SequenciaHabitos from '../../components/Dashboard/SequenciaHabitos'
import TodosHabitos from '../../components/Dashboard/TodosHabitos'
import { CompletionDate } from '../../models/HabitCompletion'
import { getLocalDateKey } from '../../store/streaks'

const Dashboard = () => {
  const [selectedDate, setSelectedDate] = useState<CompletionDate | null>(() =>
    getLocalDateKey()
  )

  return (
    <S.Dashboard>
      <Saudacao />
      <S.TopCards>
        <S.LeftCards>
          <SequenciaHabitos />
          <S.MetricsCards>
            <Conclusao />
            <FrequenciaSemanal selectedDate={selectedDate} />
          </S.MetricsCards>
        </S.LeftCards>
        <S.SideCards>
          <Calendario
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />
          <TodosHabitos selectedDate={selectedDate} />
        </S.SideCards>
      </S.TopCards>
    </S.Dashboard>
  )
}

export default Dashboard
