import { Router } from "express";
import SessionsController from "../controllers/sessions.controller.js";
import { authMiddewares } from "../middlewares/auth.middlewares.js";

const router = Router()


router.post("/register",SessionsController.register)
router.post("/login",SessionsController.login)
router.get("/current", authMiddewares, SessionsController.getCurrentUser)
router.post("/logout", SessionsController.logout)


export default router