import { configureStore } from "@reduxjs/toolkit";
import authSlice from '../Features/AuthSlice/authSlice.js'
import todoSlice from '../Features/TodoSlice/todoSlice.js'

const store = configureStore({
    reducer: {
        auth: authSlice,
        todoSlice: todoSlice
    }
})

export default store