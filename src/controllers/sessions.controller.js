import { config } from "../config/env.config.js"
import { generateToken } from "../utils/jwt.js"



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

            res.status(201).json({ status: "success", payload: req.user})
        } catch (error) {
            next(error)
        }
    }

    static async login(req, res, next) {
        try {
            const token = generateToken(req.user);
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

