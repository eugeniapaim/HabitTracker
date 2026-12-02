import * as S from './styles'

const calendarDays = Array.from({ length: 31 }, (_, index) => index + 1)

const Calendario = () => (
  <S.CalendarCard>
    <S.CardHeading>
      <div>
        <h2>Calendário de atividades</h2>
        <span>Novembro de 2026</span>
      </div>
      <S.RoundArrow aria-label="Ver calendário">↗</S.RoundArrow>
    </S.CardHeading>
    <S.Weekdays>
      {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((day, index) => (
        <span key={`${day}-${index}`}>{day}</span>
      ))}
    </S.Weekdays>
    <S.CalendarGrid>
      {calendarDays.map((day) => (
        <S.Day key={day} $day={day}>
          {day}
        </S.Day>
      ))}
    </S.CalendarGrid>
    <S.CalendarLegend>
      <span>
        <i className="muted" />
        Menos
      </span>
      <i className="low" />
      <i className="medium" />
      <i className="high" />
      <span>Mais</span>
    </S.CalendarLegend>
  </S.CalendarCard>
)

export default Calendario
