import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export type ProfileState = {
  name: string
}

const initialState: ProfileState = {
  name: 'Rafael'
}

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    replaceProfile: (state, action: PayloadAction<ProfileState>) =>
      action.payload,
    clearProfile: () => ({ name: 'Rafael' }),
    setUserName: (state, action: PayloadAction<string>) => {
      state.name = action.payload.trim() || 'Rafael'
    }
  }
})

export const { replaceProfile, clearProfile, setUserName } =
  profileSlice.actions
export default profileSlice.reducer
