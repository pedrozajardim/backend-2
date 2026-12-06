import SessionsService from "../services/sessions.service.js"
import { config } from "../config/env.config.js"

const sessionsService = new SessionsService()


class SessionsController {


    static async getCurrentUser(req, res, next) {
        try {
            const { id, email, role } = req.user
            res.status(200).json({ status: 'success', payload: { id, email, role } })
        } catch (error) {
            next(error)
        }
    }

    static async register(req, res, next) {
        try {
            const user = await sessionsService.register(req.body)
            res.status(201).json({ status: "success", payload: user })
        } catch (error) {
            next(error)
        }
    }

    static async login(req, res, next) {
        try {
            const { email, password } = (req.body)
            const token = await sessionsService.login(email, password)

            res.cookie("currentUser", token, {
                httpOnly: true,
                maxAge: 60 * 60 * 1000,
                sameSite: "lax",
                secure: config.node_env === "production"
            })
            res.status(200).json({ status: "success", message: "Login correcto" })
        } catch (error) {
            next(error)
        }
    }

    static async logout(req, res, next) {
        try {
            res.clearCookie("currentUser")
            res.status(200).json({status: 'success', message: 'Sesión cerrada'})
            } catch (error) {
                next(error)
            }
        }
}

export default SessionsController

