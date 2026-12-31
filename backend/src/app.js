import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import config from './config/config.js'

const app = express()

// Configurations

app.use(cors({ origin: config.crossOrigin, credentials: true }))
app.use(express.json({ limit: "1mb" }))
app.use(express.urlencoded({ extended: true, limit: "1mb" }))
app.use(cookieParser());

// Routes
import AuthRoutes from './routes/auth.routes.js'
import UserRoutes from './routes/user.routes.js'
import TodoRoutes from './routes/todo.routes.js'
import AdminRoutes from './routes/admin.routes.js'

// Route Declaration
app.use("/api/v1/auth", AuthRoutes)
app.use("/api/v1/user", UserRoutes)
app.use("/api/v1/todo", TodoRoutes)
app.use("/api/v1/admin", AdminRoutes)


app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;

    return res.status(statusCode).json({
        success: false,
        message: err.message || "Internal Server Error",
        errors: err.errors || []
    });
});

export { app }