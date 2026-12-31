import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    todos: []
};

const todoSlice = createSlice({
    name: "todo",
    initialState,
    reducers: {
        setTodos: (state, action) => {
            state.todos = Array.isArray(action.payload)
                ? action.payload
                : [];
        },

        addTodo: (state, action) => {
            state.todos.unshift(action.payload);
        },

        deleteTodo: (state, action) => {
            state.todos = state.todos.filter(
                (todo) => todo._id !== action.payload
            );
        },

        updateTodo: (state, action) => {
            const index = state.todos.findIndex(
                (todo) => todo._id === action.payload._id
            );

            if (index !== -1) {
                state.todos[index] = action.payload;
            }
        }
    }
});

export const {
    setTodos,
    addTodo,
    deleteTodo,
    updateTodo
} = todoSlice.actions;

export default todoSlice.reducer;