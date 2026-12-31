import mongoose from 'mongoose'

const TodoSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            minlength: [1, "Title must be at least 1 character long"],
            maxlength: [100, "Title must not exceed 100 characters"],
        },
        description: {
            type: String,
            default: null,
            maxlength: [500, "Description must not exceed 500 characters"],
            trim: true
        },
        isCompleted: {
            type: Boolean,
            default: "false"
        },
        priority: {
            type: String,
            enum: ["Low", "Medium", "High"]
        },
        category: {
            type: String,
            enum: ["Work", "Personal", "Education", "Health", "Finance"],
            default: "Personal"
        },
        isArchived: {
            type: Boolean,
            default: false
        },
        deadline: {
            type: Date,
            default: null
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    })

const Todo = mongoose.model("Todo", TodoSchema)
export default Todo