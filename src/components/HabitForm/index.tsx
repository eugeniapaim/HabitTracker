import { ChangeEvent, FormEvent, useState } from 'react'
import { Habit } from '../../models/Habit'
import { Weekday } from '../../models/Weekday'
import { useAppDispatch } from '../../store/hooks'
import { addHabit, editHabit } from '../../store/slices/habitsSlice'
import * as S from './styles'

const weekDays: { value: Weekday; label: string }[] = [
  { value: 'monday', label: 'Segunda' },
  { value: 'tuesday', label: 'Terça' },
  { value: 'wednesday', label: 'Quarta' },
  { value: 'thursday', label: 'Quinta' },
  { value: 'friday', label: 'Sexta' },
  { value: 'saturday', label: 'Sábado' },
  { value: 'sunday', label: 'Domingo' }
]

interface HabitFormProps {
  habit?: Habit
  onClose: () => void
}

const HabitForm = ({ habit, onClose }: HabitFormProps) => {
  const dispatch = useAppDispatch()
  const [name, setName] = useState(habit?.name ?? '')
  const [description, setDescription] = useState(habit?.description ?? '')
  const [color, setColor] = useState(habit?.color ?? '#6C63FF')
  const [daysOfWeek, setDaysOfWeek] = useState<Weekday[]>(
    habit?.daysOfWeek ?? []
  )
  const [nameError, setNameError] = useState('')

  const toggleDay = (day: Weekday) => {
    setDaysOfWeek((selectedDays) =>
      selectedDays.includes(day)
        ? selectedDays.filter((selectedDay) => selectedDay !== day)
        : [...selectedDays, day]
    )
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setNameError('Informe o nome do hábito.')
      return
    }

    const editableHabit = {
      id:
        habit?.id ??
        `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
      name: trimmedName,
      description: description.trim() || undefined,
      color,
      daysOfWeek: weekDays
        .map(({ value }) => value)
        .filter((day) => daysOfWeek.includes(day))
    }

    if (habit) {
      dispatch(editHabit(editableHabit))
    } else {
      dispatch(
        addHabit({
          ...editableHabit,
          createdAt: new Date().toISOString(),
          status: 'active'
        })
      )
    }
    onClose()
  }

  return (
    <S.Overlay>
      <S.Dialog
        role="dialog"
        aria-modal="true"
        aria-labelledby="habit-form-title"
      >
        <S.Form onSubmit={handleSubmit} noValidate>
          <S.FormHeading>
            <h2 id="habit-form-title">
              {habit ? 'Editar hábito' : 'Novo hábito'}
            </h2>
            <button type="button" aria-label="Fechar" onClick={onClose}>
              ×
            </button>
          </S.FormHeading>

          <S.Field>
            <label htmlFor="habit-name">Nome do hábito *</label>
            <input
              autoFocus
              id="habit-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                if (nameError) setNameError('')
              }}
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? 'habit-name-error' : undefined}
            />
            {nameError && (
              <S.ErrorMessage id="habit-name-error" role="alert">
                {nameError}
              </S.ErrorMessage>
            )}
          </S.Field>

          <S.Field>
            <label htmlFor="habit-description">Descrição</label>
            <textarea
              id="habit-description"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </S.Field>

          <S.Field>
            <label htmlFor="habit-color">Cor de identificação</label>
            <S.ColorInput
              id="habit-color"
              type="color"
              value={color}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                setColor(event.target.value)
              }
            />
          </S.Field>

          <fieldset>
            <legend>Dias da semana</legend>
            <S.WeekdayGrid>
              {weekDays.map(({ value, label }) => (
                <label key={value}>
                  <input
                    type="checkbox"
                    checked={daysOfWeek.includes(value)}
                    onChange={() => toggleDay(value)}
                  />
                  {label}
                </label>
              ))}
            </S.WeekdayGrid>
          </fieldset>

          <S.FormActions>
            <button type="button" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit">
              {habit ? 'Salvar alterações' : 'Salvar hábito'}
            </button>
          </S.FormActions>
        </S.Form>
      </S.Dialog>
    </S.Overlay>
  )
}

export default HabitForm
