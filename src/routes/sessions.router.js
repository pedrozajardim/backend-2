import { Router } from "express";
import SessionsController from "../controllers/sessions.controller.js";
import { authMiddewares } from "../middlewares/auth.middlewares.js";
import passport from "passport";

const router = Router()


router.post("/register",passport.authenticate("register",{session:false}),SessionsController.register)
router.post("/login",passport.authenticate("login",{session:false}),SessionsController.login)
router.get("/current", passport.authenticate("current",{session:false}) , SessionsController.getCurrentUser)
router.post("/logout", SessionsController.logout)


export default router