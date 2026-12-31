import { useEffect, useState } from "react";
import { X } from "lucide-react";

const emptyForm = {
    title: "",
    description: "",
    priority: "MEDIUM",
    category: "",
    deadline: ""
};

const TodoFormCMP = ({
    initialData = null,
    onSubmit,
    onClose,
    isLoading = false,
    categories = []
}) => {
    const [formData, setFormData] = useState(emptyForm);
    const [error, setError] = useState("");

    useEffect(() => {
        if (initialData) {
            setFormData({
                title: initialData.title || "",
                description: initialData.description || "",
                priority: (initialData.priority || "MEDIUM").toUpperCase(),
                category: initialData.category || "",
                deadline: initialData.deadline
                    ? new Date(initialData.deadline)
                        .toISOString()
                        .split("T")[0]
                    : ""
            });
        } else {
            setFormData(emptyForm);
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title.trim()) {
            setError("Please enter a task title.");
            return;
        }

        if (formData.title.trim().length > 100) {
            setError("Title cannot exceed 100 characters.");
            return;
        }

        if (formData.description.length > 500) {
            setError("Description cannot exceed 500 characters.");
            return;
        }

        try {
            setError("");

            await onSubmit({
                ...formData,
                title: formData.title.trim(),
                description: formData.description.trim(),
                deadline: formData.deadline || null
            });
        } catch (err) {
            setError(err?.message || "Something went wrong.");
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm">

            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#303731] bg-[#1D2420] p-6 shadow-2xl sm:p-8">

                <div className="mb-7 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-semibold text-[#EAEDE9]">
                            {initialData ? "Update Task" : "Create New Task"}
                        </h2>

                        <p className="mt-1 text-sm text-[#929A91]">
                            {initialData
                                ? "Make changes to your task."
                                : "Add a new task to your list."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isLoading}
                        className="rounded-lg p-2 text-[#929A91] hover:bg-[#303731] hover:text-white disabled:opacity-40"
                    >
                        <X size={21} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#D8DED7]">
                            Task Title
                        </label>

                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            maxLength={100}
                            placeholder="What do you need to do?"
                            className="w-full rounded-xl border border-[#39463E] bg-[#171A19] px-4 py-3 text-sm text-white outline-none focus:border-[#91B49A]"
                        />

                        <p className="mt-1 text-right text-xs text-[#929A91]">
                            {formData.title.length}/100
                        </p>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#D8DED7]">
                            Description
                        </label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            maxLength={500}
                            rows={4}
                            placeholder="Add some details about your task..."
                            className="w-full resize-none rounded-xl border border-[#39463E] bg-[#171A19] px-4 py-3 text-sm text-white outline-none focus:border-[#91B49A]"
                        />

                        <p className="mt-1 text-right text-xs text-[#929A91]">
                            {formData.description.length}/500
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-[#D8DED7]">
                                Priority
                            </label>

                            <select
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                className="w-full rounded-xl border border-[#39463E] bg-[#171A19] px-4 py-3 text-sm text-white outline-none focus:border-[#91B49A]"
                            >
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-[#D8DED7]">
                                Category
                            </label>

                            <input
                                type="text"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                list="todo-categories"
                                placeholder="e.g. Work"
                                className="w-full rounded-xl border border-[#39463E] bg-[#171A19] px-4 py-3 text-sm text-white outline-none focus:border-[#91B49A]"
                            />

                            <datalist id="todo-categories">
                                {categories.map((category) => (
                                    <option key={category} value={category} />
                                ))}
                            </datalist>
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#D8DED7]">
                            Deadline
                        </label>

                        <input
                            type="date"
                            name="deadline"
                            value={formData.deadline}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-[#39463E] bg-[#171A19] px-4 py-3 text-sm text-white outline-none focus:border-[#91B49A]"
                        />
                    </div>

                    {error && (
                        <div className="rounded-lg border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-400">
                            {error}
                        </div>
                    )}

                    <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="rounded-xl border border-[#39463E] px-6 py-3 text-sm font-medium text-[#D8DED7] hover:bg-[#303731] disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#91B49A] px-6 py-3 text-sm font-semibold text-[#171B19] hover:bg-[#A5C5AD] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isLoading && (
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#39463E] border-t-[#171B19]" />
                            )}

                            {isLoading
                                ? "Saving..."
                                : initialData
                                    ? "Update Task"
                                    : "Create Task"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default TodoFormCMP;