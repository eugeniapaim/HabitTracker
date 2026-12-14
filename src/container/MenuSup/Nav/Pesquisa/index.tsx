import { ChangeEvent } from 'react'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { setSearchQuery } from '../../../../store/slices/filtersSlice'
import { WrapperPesquisa, IconeLupa, InputPesquisa } from './styles'

const Pesquisa = () => {
  const dispatch = useAppDispatch()
  const searchQuery = useAppSelector((state) => state.filters.searchQuery ?? '')

  return (
    <WrapperPesquisa>
      <IconeLupa aria-hidden="true">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </IconeLupa>

      <InputPesquisa
        type="text"
        aria-label="Pesquisar hábitos"
        placeholder="Pesquisar..."
        value={searchQuery}
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          dispatch(setSearchQuery(event.target.value))
        }
      />
    </WrapperPesquisa>
  )
}

export default Pesquisa
