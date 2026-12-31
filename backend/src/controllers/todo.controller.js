import ApiError from '../utils/ApiError.utils.js'
import ApiResponse from '../utils/ApiResponse.utils.js'
import asyncHandler from '../utils/asyncHandler.utils.js'
import User from '../models/user.model.js'
import Todo from '../models/todo.model.js'
import mongoose from 'mongoose'

const allowedPriorities = ["Low", "Medium", "High"];
const allowedCategories = ["Work", "Personal", "Education", "Health", "Finance"];

const createTodo = asyncHandler(async (req, res) => {
    const { title, description, priority, category, deadline } = req.body;
    const fieldsToCreate = {};

    if (!title?.trim()) {
        throw new ApiError(400, "Title is required")
    }

    if (title.length > 100) {
        throw new ApiError(400, "Title must not exceed 100 characters")
    };

    fieldsToCreate.title = title.trim()

    if (description?.trim()) {
        if (description.length > 500) {
            throw new ApiError(400, "Description must not exceed 500 characters")
        }

        fieldsToCreate.description = description
    }

    if (priority?.trim()) {

        if (!allowedPriorities.includes(priority)) {
            throw new ApiError(400, "Invalid Priority!")
        }

        fieldsToCreate.priority = priority.trim()
    }

    if (category?.trim()) {
        if (!allowedCategories.includes(category)) {
            throw new ApiError(400, "Invalid category")
        }

        fieldsToCreate.category = category
    }

    if (deadline !== undefined && deadline !== null) {
        if (
            typeof deadline !== "string" ||
            !deadline.trim() ||
            isNaN(Date.parse(deadline))
        ) {
            throw new ApiError(400, "Invalid deadline.");
        }

        fieldsToCreate.deadline = deadline
    }

    fieldsToCreate.userId = req.user._id
    const todo = await Todo.create(fieldsToCreate)

    return res.status(200).json(
        new ApiResponse(200, todo, "Todo created successfully")
    )

});

const getAllTodos = asyncHandler(async (req, res) => {
    const todos = await Todo.find({ userId: req.user._id });

    return res.status(200).json(
        new ApiResponse(200, todos, "All todos fetched successfully")
    )
});

const updateTodoById = asyncHandler(async (req, res) => {
    const { title, description, priority, category, deadline } = req.body;
    const { todoId } = req.params

    const fieldsToUpdate = {};
    if (!todoId || !mongoose.Types.ObjectId.isValid(todoId)) {
        throw new ApiError(400, "Invalid Todo Id")
    }

    if (!title?.trim()) {
        throw new ApiError(400, "Title is required")
    }

    if (title.length > 100) {
        throw new ApiError(400, "Title must not exceed 100 characters")
    };

    fieldsToUpdate.title = title.trim()

    if (description?.trim()) {
        if (description.length > 500) {
            throw new ApiError(400, "Description must not exceed 500 characters")
        }

        fieldsToUpdate.description = description
    }


    if (priority?.trim()) {

        if (!allowedPriorities.includes(priority)) {
            throw new ApiError(400, "Invalid Priority!")
        }

        fieldsToUpdate.priority = priority.trim()
    }

    if (category?.trim()) {
        if (!allowedCategories.includes(category)) {
            throw new ApiError(400, "Invalid category")
        }

        fieldsToUpdate.category = category
    }

    if (deadline !== undefined && deadline !== null) {
        if (
            typeof deadline !== "string" ||
            !deadline.trim() ||
            isNaN(Date.parse(deadline))
        ) {
            throw new ApiError(400, "Invalid deadline.");
        }

        fieldsToUpdate.deadline = deadline
    }

    fieldsToUpdate.userId = req.user._id
    const todo = await Todo.findByIdAndUpdate(todoId, {
        $set: fieldsToUpdate
    }, {
        returnDocument: "after"
    });

    if (!todo) {
        throw new ApiError(404, "Todo not found")
    }

    return res.status(200).json(
        new ApiResponse(200, todo, "Todo updated successfully")
    )
});

const deleteTodoById = asyncHandler(async (req, res) => {
    const { todoId } = req.params

    if (!todoId || !mongoose.Types.ObjectId.isValid(todoId)) {
        throw new ApiError(400, "Invalid todoId")
    }

    const todo = await Todo.findByIdAndDelete(todoId);

    if (!todo) {
        throw new ApiError(404, "Todo not found")
    }

    return res.status(200).json(
        new ApiResponse(200, {}, "Todo deleted successfully")
    )
});

const toggleTodoStatus = asyncHandler(async (req, res) => {
    const { todoId } = req.params
    const { statusState } = req.body

    if (!todoId || !mongoose.Types.ObjectId.isValid(todoId)) {
        throw new ApiError(400, "Invalid todoId")
    }

    if (!statusState?.trim()) {
        throw new ApiError(400, "Invalid statusState")
    }

    const todoDoc = await Todo.findById(todoId);

    if (!todoDoc) {
        throw new ApiError(404, "Todo not found")
    }

    if (todoDoc.userId.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not authorized to access this todo.");
    }

    const todo = await Todo.findByIdAndUpdate(todoId, {
        $set: {
            todoStatus: statusState
        }
    }, {
        returnDocument: "after"
    });

    return res.status(200).json(
        new ApiResponse(200, todo, "Todo status updated successfully")
    )
});

const toggleArchiveTodo = asyncHandler(async (req, res) => {
    const { todoId } = req.params

    if (!todoId || !mongoose.Types.ObjectId.isValid(todoId)) {
        throw new ApiError(400, "Invalid todoId")
    }

    const todoDoc = await Todo.findById(todoId);

    if (!todoDoc) {
        throw new ApiError(404, "Todo not found")
    }

    if (todoDoc.userId.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not authorized to access this todo.");
    }

    todoDoc.isArchived = !todoDoc.isArchived
    await todoDoc.save()

    const todo = await Todo.findById(todoId);

    return res.status(200).json(
        new ApiResponse(200, todo, "Todo Archived Successfully")
    )


});

const toggleTodoComplete = asyncHandler(async (req, res) => {
    const { todoId } = req.params

    if (!todoId || !mongoose.Types.ObjectId.isValid(todoId)) {
        throw new ApiError(400, "Invalid Todo Id")
    }

    const todo = await Todo.findById(todoId);

    if (todo.userId.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not authorized to do this!")
    }

    todo.isCompleted = !todo.isCompleted
    await todo.save()

    const todoDoc = await Todo.findById(todo._id);

    return res.status(200).json(
        new ApiResponse(200, todoDoc, "Todo completed!")
    )

})


const addTodoInBulk = asyncHandler(async (req, res) => {
    const { todos } = req.body;

    // Validate request
    if (!Array.isArray(todos) || todos.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Please provide a non-empty todos array."
        });
    }

    if (todos.length > 100) {
        return res.status(400).json({
            success: false,
            message: "Maximum 100 todos allowed per request."
        });
    }

    // Get authenticated user's ID
    const userId = req.user._id;

    // Attach userId to every todo
    const todosWithUserId = todos.map((todo) => ({
        ...todo,
        userId: userId
    }));

    // Insert all todos
    const createdTodos = await Todo.insertMany(todosWithUserId);

    return res.status(201).json(
        new ApiResponse(
            201,
            createdTodos,
            "Bulk data uploaded successfully"
        )
    );
});


export {
    createTodo,
    getAllTodos,
    updateTodoById,
    deleteTodoById,
    toggleTodoStatus,
    toggleArchiveTodo,
    addTodoInBulk,
    toggleTodoComplete
}