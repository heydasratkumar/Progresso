import { Router } from "express";
import { register,login,logout,refreshAccessToken } from "../controllers/auth.controller.js";
import verifyJWT from "../middlewares/auth.middleware.js";

const router = Router()

router.route("/register").post(register)
router.route("/refresh-access").post(refreshAccessToken)
router.route("/login").post(login)

// Secured Routes
router.route("/logout").post(verifyJWT,logout)

export default router