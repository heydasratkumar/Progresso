import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import TodoCardCMP from "../TodoCard/TodoCardCMP";
import TodoFormCMP from "../TodoFormCMP/TodoFormCMP";
import api from "../Api/Api.component";

import {
    deleteTodo,
    updateTodo
} from "../../app/Features/TodoSlice/todoSlice";

const Archived = () => {
    const dispatch = useDispatch();

    const { todos = [] } = useSelector((state) => state.todoSlice);

    const [pendingTodoId, setPendingTodoId] = useState(null);
    const [selectedTodo, setSelectedTodo] = useState(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const [error, setError] = useState("");

    const archivedTodos = useMemo(
        () => todos.filter((todo) => todo.isArchived),
        [todos]
    );

    const categories = useMemo(
        () => [...new Set(todos.map((todo) => todo.category).filter(Boolean))],
        [todos]
    );

    const getErrorMessage = (err, fallback) =>
        err?.response?.data?.message || err?.message || fallback;

    const handleArchive = async (id) => {
        try {
            setPendingTodoId(id);
            setError("");

            const res = await api.patch(`/todo/toggle-archive/${id}`);

            if (!res.data.success || !res.data.data) {
                throw new Error(res.data.message || "Could not unarchive task.");
            }

            dispatch(updateTodo(res.data.data));
        } catch (err) {
            setError(getErrorMessage(err, "Failed to unarchive task."));
        } finally {
            setPendingTodoId(null);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this task?")) {
            return;
        }

        try {
            setPendingTodoId(id);
            setError("");

            const res = await api.delete(`/todo/delete/${id}`);

            if (!res.data.success) {
                throw new Error(res.data.message || "Could not delete task.");
            }

            dispatch(deleteTodo(id));
        } catch (err) {
            setError(getErrorMessage(err, "Failed to delete task."));
        } finally {
            setPendingTodoId(null);
        }
    };

    const handleComplete = async (id) => {
        try {
            setPendingTodoId(id);
            setError("");

            const res = await api.patch(`/todo/c/toggle/${id}`);

            if (!res.data.success || !res.data.data) {
                throw new Error(res.data.message || "Could not update task.");
            }

            dispatch(updateTodo(res.data.data));
        } catch (err) {
            setError(getErrorMessage(err, "Failed to update task."));
        } finally {
            setPendingTodoId(null);
        }
    };

    const handleUpdate = async (formData) => {
        if (!selectedTodo?._id) return;

        try {
            setIsUpdating(true);
            setError("");

            const res = await api.patch(
                `/todo/update/${selectedTodo._id}`,
                formData
            );

            if (!res.data.success || !res.data.data) {
                throw new Error(res.data.message || "Could not update task.");
            }

            dispatch(updateTodo(res.data.data));
            setSelectedTodo(null);
        } catch (err) {
            const message = getErrorMessage(err, "Failed to update task.");
            setError(message);
            throw new Error(message);
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#171A19] px-4 py-8 text-[#EAEDE9] sm:px-8 lg:px-10">

            <div className="mb-8">
                <p className="mb-2 text-sm font-medium text-[#91B49A]">
                    YOUR TASKS
                </p>

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-semibold">
                            Archived Tasks
                        </h1>

                        <p className="mt-2 text-sm text-[#929A91]">
                            Tasks you've moved out of your active list.
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#303731] bg-[#1D2420] px-5 py-3">
                        <p className="text-2xl font-semibold text-[#91B49A]">
                            {archivedTodos.length}
                        </p>

                        <p className="text-xs text-[#929A91]">
                            Archived tasks
                        </p>
                    </div>
                </div>
            </div>

            {error && (
                <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-red-900/50 bg-red-950/30 px-5 py-4">
                    <p className="text-sm text-red-400">{error}</p>

                    <button
                        type="button"
                        onClick={() => setError("")}
                        className="text-sm text-red-300 hover:text-white"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {archivedTodos.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {archivedTodos.map((todo) => (
                        <TodoCardCMP
                            key={todo._id}
                            todo={todo}
                            onArchive={handleArchive}
                            onDelete={handleDelete}
                            onToggleComplete={handleComplete}
                            onUpdate={setSelectedTodo}
                            isLoading={pendingTodoId === todo._id}
                        />
                    ))}
                </div>
            ) : (
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#39463E] bg-[#1D2420]/50 px-6 text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#303731] text-3xl">
                        📦
                    </div>

                    <h2 className="text-lg font-semibold">
                        No archived tasks
                    </h2>

                    <p className="mt-2 max-w-sm text-sm text-[#929A91]">
                        Tasks you archive will appear here.
                    </p>
                </div>
            )}

            {selectedTodo && (
                <TodoFormCMP
                    initialData={selectedTodo}
                    onSubmit={handleUpdate}
                    onClose={() => {
                        if (!isUpdating) setSelectedTodo(null);
                    }}
                    categories={categories}
                    isLoading={isUpdating}
                />
            )}

        </main>
    );
};

export default Archived;