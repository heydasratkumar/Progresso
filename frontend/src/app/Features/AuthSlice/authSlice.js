import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    isAuthenticated: false,
    userData: null,
    isLoading: true
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        login: (state, action) => {
            state.isAuthenticated = true
            state.userData = action.payload
        },
        logout: (state) => {
            state.isAuthenticated = false
            state.userData = null
        },
        setLoading: (state, action) => {
            state.isLoading = action.payload
        },
        updateProfileImage: (state, action) => {
            state.userData.profileImage.url = action.payload
        }
    }
})

export const { login, logout, setLoading, updateProfileImage } = authSlice.actions
export default authSlice.reducer