import { ChangeEvent, FormEvent, useState } from 'react'
import { Habit } from '../../models/Habit'
import { Weekday } from '../../models/Weekday'
import { useAppDispatch } from '../../store/hooks'
import {
  createHabitSupabase,
  editHabitSupabase
} from '../../store/supabaseWritesSlice'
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

const createUuid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
        const random = Math.floor(Math.random() * 16)
        const value = character === 'x' ? random : (random & 0x3) | 0x8
        return value.toString(16)
      })

const HabitForm = ({ habit, onClose }: HabitFormProps) => {
  const dispatch = useAppDispatch()
  const [name, setName] = useState(habit?.name ?? '')
  const [description, setDescription] = useState(habit?.description ?? '')
  const [color, setColor] = useState(habit?.color ?? '#6C63FF')
  const [daysOfWeek, setDaysOfWeek] = useState<Weekday[]>(
    habit?.daysOfWeek ?? []
  )
  const [nameError, setNameError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const toggleDay = (day: Weekday) => {
    setDaysOfWeek((selectedDays) =>
      selectedDays.includes(day)
        ? selectedDays.filter((selectedDay) => selectedDay !== day)
        : [...selectedDays, day]
    )
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setNameError('Informe o nome do hábito.')
      return
    }

    const editableHabit = {
      id: habit?.id ?? createUuid(),
      name: trimmedName,
      description: description.trim() || undefined,
      color,
      daysOfWeek: weekDays
        .map(({ value }) => value)
        .filter((day) => daysOfWeek.includes(day))
    }

    setSaving(true)
    setSaveError('')
    try {
      if (habit) {
        await dispatch(editHabitSupabase(editableHabit)).unwrap()
      } else {
        await dispatch(
          createHabitSupabase({
            ...editableHabit,
            createdAt: new Date().toISOString(),
            status: 'active'
          })
        ).unwrap()
      }
      onClose()
    } catch (error) {
      setSaveError(
        typeof error === 'string' ? error : 'Não foi possível salvar o hábito.'
      )
    } finally {
      setSaving(false)
    }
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

          {saveError && (
            <p role="alert" style={{ color: '#9e3527' }}>
              {saveError}
            </p>
          )}

          <S.FormActions>
            <button type="button" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" disabled={saving}>
              {habit ? 'Salvar alterações' : 'Salvar hábito'}
            </button>
          </S.FormActions>
        </S.Form>
      </S.Dialog>
    </S.Overlay>
  )
}

export default HabitForm
