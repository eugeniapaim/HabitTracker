import { useState } from 'react'
import HabitForm from '../../HabitForm'
import { NovoHabitoButton } from './styles'

interface NovoHabitoProps {
  label?: string
}

const NovoHabito = ({ label = 'Novo hábito' }: NovoHabitoProps) => {
  const [isFormOpen, setIsFormOpen] = useState(false)

  return (
    <>
      <NovoHabitoButton type="button" onClick={() => setIsFormOpen(true)}>
        {label}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </NovoHabitoButton>
      {isFormOpen && <HabitForm onClose={() => setIsFormOpen(false)} />}
    </>
  )
}

export default NovoHabito
