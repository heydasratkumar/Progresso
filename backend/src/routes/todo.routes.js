import { Router } from 'express'
import verifyJWT from '../middlewares/auth.middleware.js'
import { createTodo, getAllTodos, updateTodoById, deleteTodoById, toggleTodoStatus, toggleArchiveTodo, addTodoInBulk, toggleTodoComplete } from '../controllers/todo.controller.js'

const router = Router()
router.use(verifyJWT)

router.route("/")
    .post(createTodo)
    .get(getAllTodos)

router.route("/update/:todoId")
    .patch(updateTodoById)

router.route("/delete/:todoId")
    .delete(deleteTodoById)

router.route("/toggle/:todoId")
    .patch(toggleTodoStatus)

router.route("/c/toggle/:todoId")
    .patch(toggleTodoComplete)

router.route("/toggle-archive/:todoId")
    .patch(toggleArchiveTodo)

router.route("/bulk").post(addTodoInBulk)


export default router