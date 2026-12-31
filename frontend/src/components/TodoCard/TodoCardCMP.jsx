import { useEffect, useRef, useState } from "react";

import {
    MoreHorizontal,
    Archive,
    CheckCircle2,
    Circle,
    Pencil,
    Trash2
} from "lucide-react";

const TodoCardCMP = ({
    todo,
    onArchive,
    onToggleComplete,
    onUpdate,
    onDelete,
    isLoading = false
}) => {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target)
            ) {
                setMenuOpen(false);
            }
        };

        document.addEventListener("pointerdown", handleClickOutside);

        return () => {
            document.removeEventListener(
                "pointerdown",
                handleClickOutside
            );
        };
    }, []);

    const priorityColors = {
        HIGH: "bg-[#422D2A] text-[#D18B80]",
        MEDIUM: "bg-[#403A28] text-[#D6B96F]",
        LOW: "bg-[#293A38] text-[#91B9AE]"
    };

    const formattedDeadline = todo.deadline
        ? new Date(todo.deadline).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        })
        : null;

    const handleAction = (callback) => {
        setMenuOpen(false);
        callback?.(todo._id);
    };

    return (
        <article className="relative rounded-xl border border-[#303A33] bg-[#1D2420] p-5 transition hover:border-[#465449]">

            <div className="flex items-start justify-between gap-4">

                <div className="min-w-0 flex-1">
                    <h3
                        className={`break-words text-base font-semibold leading-6 ${
                            todo.isCompleted
                                ? "text-[#78847A] line-through"
                                : "text-[#EAEDE9]"
                        }`}
                    >
                        {todo.title}
                    </h3>
                </div>

                <div className="relative shrink-0" ref={menuRef}>
                    <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => setMenuOpen((prev) => !prev)}
                        className="rounded-lg p-2 text-[#929A91] hover:bg-[#303A33] hover:text-white disabled:opacity-40"
                    >
                        <MoreHorizontal size={21} />
                    </button>

                    {menuOpen && (
                        <div className="absolute right-0 top-10 z-20 w-44 rounded-xl border border-[#39463E] bg-[#222925] p-1.5 shadow-xl">

                            <button
                                type="button"
                                disabled={isLoading}
                                onClick={() =>
                                    handleAction(onToggleComplete)
                                }
                                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#C5CEC7] hover:bg-[#303B34] disabled:opacity-40"
                            >
                                {todo.isCompleted ? (
                                    <Circle size={16} />
                                ) : (
                                    <CheckCircle2 size={16} />
                                )}

                                {todo.isCompleted
                                    ? "Mark incomplete"
                                    : "Mark completed"}
                            </button>

                            <button
                                type="button"
                                disabled={isLoading}
                                onClick={() => {
                                    setMenuOpen(false);
                                    onUpdate?.(todo);
                                }}
                                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#C5CEC7] hover:bg-[#303B34] disabled:opacity-40"
                            >
                                <Pencil size={16} />
                                Update
                            </button>

                            <div className="my-1 border-t border-[#39463E]" />

                            <button
                                type="button"
                                disabled={isLoading}
                                onClick={() => handleAction(onArchive)}
                                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#D18B80] hover:bg-[#422D2A] disabled:opacity-40"
                            >
                                <Archive size={16} />
                                {todo.isArchived ? "Unarchive" : "Archive"}
                            </button>

                            <button
                                type="button"
                                disabled={isLoading}
                                onClick={() => handleAction(onDelete)}
                                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#D18B80] hover:bg-[#422D2A] disabled:opacity-40"
                            >
                                <Trash2 size={16} />
                                Delete
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {todo.description && (
                <p className="mt-3  text-sm leading-6 text-[#929A91] [overflow-wrap:anywhere]">
                    {todo.description}
                </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2">

                {todo.priority && (
                    <span
                        className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                            priorityColors[todo.priority.toUpperCase()] ||
                            "bg-[#29352F] text-[#A5ADA7]"
                        }`}
                    >
                        {todo.priority}
                    </span>
                )}

                {formattedDeadline && (
                    <span className="rounded-md bg-[#29352F] px-2.5 py-1 text-[11px] text-[#A5ADA7]">
                        Due {formattedDeadline}
                    </span>
                )}

                {todo.category && (
                    <span className="rounded-md border border-[#39463E] px-2.5 py-1 text-[11px] text-[#929A91]">
                        {todo.category}
                    </span>
                )}

            </div>

            {isLoading && (
                <div className="mt-4 flex items-center gap-2 text-xs text-[#91B49A]">
                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-[#39463E] border-t-[#91B49A]" />
                    Processing...
                </div>
            )}

        </article>
    );
};

export default TodoCardCMP;