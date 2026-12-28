import { ChangeEvent, useEffect, useRef } from 'react'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { setSearchQuery } from '../../../../store/slices/filtersSlice'
import { WrapperPesquisa, IconeLupa, InputPesquisa } from './styles'
import { savePreferencesSupabase } from '../../../../store/supabaseWritesSlice'

const Pesquisa = () => {
  const dispatch = useAppDispatch()
  const searchQuery = useAppSelector((state) => state.filters.searchQuery ?? '')
  const habitFilter = useAppSelector(
    (state) => state.filters.habitFilter ?? 'active'
  )
  const habitSort = useAppSelector(
    (state) => state.filters.habitSort ?? 'createdAt'
  )
  const debounceRef = useRef<number>()

  useEffect(
    () => () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current)
    },
    []
  )

  const handleSearch = (value: string) => {
    dispatch(setSearchQuery(value))
    if (debounceRef.current) window.clearTimeout(debounceRef.current)
    debounceRef.current = window.setTimeout(() => {
      dispatch(
        savePreferencesSupabase({
          searchQuery: value,
          habitFilter,
          habitSort
        })
      )
    }, 400)
  }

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
          handleSearch(event.target.value)
        }
      />
    </WrapperPesquisa>
  )
}

export default Pesquisa
