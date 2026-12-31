import { useEffect, useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Plus } from "lucide-react";

import TodoFormCMP from "../TodoFormCMP/TodoFormCMP";
import TodoCardCMP from "../TodoCard/TodoCardCMP";
import api from "../Api/Api.component";

import {
    deleteTodo,
    updateTodo,
    setTodos,
    addTodo
} from "../../app/Features/TodoSlice/todoSlice";

const DashboardCMP = () => {
    const { todos = [] } = useSelector((state) => state.todoSlice);
    const dispatch = useDispatch();

    const [isFetching, setIsFetching] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [pendingTodoId, setPendingTodoId] = useState(null);

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [selectedTodo, setSelectedTodo] = useState(null);

    const [error, setError] = useState("");

    const getErrorMessage = (err, fallback) =>
        err?.response?.data?.message ||
        err?.message ||
        fallback;

    // Fetch todos
    useEffect(() => {
        const fetchTodos = async () => {
            try {
                setIsFetching(true);
                setError("");

                const res = await api.get("/todo");

                if (res.data.success) {
                    dispatch(setTodos(res.data.data || []));
                } else {
                    throw new Error(res.data.message || "Failed to fetch tasks.");
                }
            } catch (err) {
                setError(getErrorMessage(err, "Failed to fetch your tasks."));
            } finally {
                setIsFetching(false);
            }
        };

        fetchTodos();
    }, [dispatch]);

    // Date
    const today = new Date();

    const startOfToday = new Date(today);
    startOfToday.setHours(0, 0, 0, 0);

    const tomorrow = new Date(startOfToday);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const greeting =
        today.getHours() < 12
            ? "Good morning"
            : today.getHours() < 18
                ? "Good afternoon"
                : "Good evening";

    const formattedDate = today.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long"
    });

    // Derived data
    const activeTodos = useMemo(
        () => todos.filter((todo) => !todo.isArchived),
        [todos]
    );

    const categories = useMemo(
        () => [...new Set(todos.map((todo) => todo.category).filter(Boolean))],
        [todos]
    );

    const stats = useMemo(() => {
        const visible = todos.filter((todo) => !todo.isArchived);

        return [
            {
                title: "Active tasks",
                count: visible.filter((todo) => !todo.isCompleted).length
            },
            {
                title: "Completed",
                count: visible.filter((todo) => todo.isCompleted).length
            },
            {
                title: "Due today",
                count: visible.filter((todo) => {
                    if (!todo.deadline || todo.isCompleted) return false;

                    const deadline = new Date(todo.deadline);
                    return deadline >= startOfToday && deadline < tomorrow;
                }).length
            },
            {
                title: "Overdue",
                count: visible.filter((todo) => {
                    if (!todo.deadline || todo.isCompleted) return false;

                    return new Date(todo.deadline) < startOfToday;
                }).length
            }
        ];
    }, [todos]);

    const dueToday = stats[2].count;

    // Create
    const handleCreate = async (formData) => {
        try {
            setIsCreating(true);
            setError("");

            const res = await api.post("/todo", formData);

            if (!res.data.success || !res.data.data) {
                throw new Error(res.data.message || "Could not create task.");
            }

            dispatch(addTodo(res.data.data));
            setIsCreateOpen(false);
        } catch (err) {
            const message = getErrorMessage(err, "Failed to create task.");
            setError(message);
            throw new Error(message);
        } finally {
            setIsCreating(false);
        }
    };

    // Update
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

    // Archive / Unarchive
    const handleArchive = async (id) => {
        try {
            setPendingTodoId(id);
            setError("");

            const res = await api.patch(`/todo/toggle-archive/${id}`);

            if (!res.data.success || !res.data.data) {
                throw new Error(res.data.message || "Could not archive task.");
            }

            dispatch(updateTodo(res.data.data));
        } catch (err) {
            setError(getErrorMessage(err, "Failed to archive task."));
        } finally {
            setPendingTodoId(null);
        }
    };

    // Delete
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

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

    // Complete / Incomplete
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

    const handleOpenCreate = () => {
        setError("");
        setSelectedTodo(null);
        setIsCreateOpen(true);
    };

    const handleOpenUpdate = (todo) => {
        setError("");
        setIsCreateOpen(false);
        setSelectedTodo(todo);
    };

    const handleCloseForm = () => {
        if (isCreating || isUpdating) return;

        setIsCreateOpen(false);
        setSelectedTodo(null);
    };

    return (
        <main className="min-h-screen bg-[#171A19] px-5 py-8 font-['Poppins',sans-serif] text-[#EAEDE9] sm:px-8">

            <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                        {greeting}
                    </h1>

                    <p className="mt-2 text-sm text-[#929A91] sm:text-base">
                        {formattedDate} · {dueToday} tasks due today
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleOpenCreate}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#91B49A] px-6 py-4 text-sm font-semibold text-[#171B19] hover:bg-[#A5C5AD]"
                >
                    <Plus size={19} />
                    New task
                </button>
            </section>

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

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                    <div
                        key={stat.title}
                        className="rounded-2xl border border-[#303731] bg-[#1D2420] p-6"
                    >
                        <p className="text-sm text-[#929A91]">
                            {stat.title}
                        </p>

                        <h2 className="mt-2 text-4xl font-semibold">
                            {stat.count}
                        </h2>
                    </div>
                ))}
            </section>

            <section className="mt-10">
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">
                            Your Tasks
                        </h2>

                        <p className="mt-1 text-sm text-[#929A91]">
                            All your active and completed tasks.
                        </p>
                    </div>

                    <span className="text-sm text-[#929A91]">
                        {activeTodos.length} tasks
                    </span>
                </div>

                {isFetching ? (
                    <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-[#303731] bg-[#1D2420]">
                        <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#39463E] border-t-[#91B49A]" />

                        <p className="mt-4 text-sm text-[#929A91]">
                            Loading your tasks...
                        </p>
                    </div>
                ) : activeTodos.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        {activeTodos.map((todo) => (
                            <TodoCardCMP
                                key={todo._id}
                                todo={todo}
                                onArchive={handleArchive}
                                onDelete={handleDelete}
                                onToggleComplete={handleComplete}
                                onUpdate={handleOpenUpdate}
                                isLoading={pendingTodoId === todo._id}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-[#39463E] bg-[#1D2420] px-5 py-12 text-center">
                        <h3 className="text-base font-medium">
                            No tasks yet
                        </h3>

                        <p className="mt-2 text-sm text-[#929A91]">
                            Create your first task to get started.
                        </p>
                    </div>
                )}
            </section>

            {isCreateOpen && (
                <TodoFormCMP
                    onSubmit={handleCreate}
                    onClose={handleCloseForm}
                    categories={categories}
                    isLoading={isCreating}
                />
            )}

            {selectedTodo && (
                <TodoFormCMP
                    initialData={selectedTodo}
                    onSubmit={handleUpdate}
                    onClose={handleCloseForm}
                    categories={categories}
                    isLoading={isUpdating}
                />
            )}

        </main>
    );
};

export default DashboardCMP;