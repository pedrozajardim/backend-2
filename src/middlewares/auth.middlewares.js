import { createdError } from "../utils/createdError.js"
import { verifyToken } from "../utils/jwt.js"


export const authMiddewares = (req,res,next) =>{
    try {
        const token = req.cookies.currentUser

        if(!token){
            throw createdError("No autenticado",401)
        }

        req.user= verifyToken(token)

        next()
    } catch (error) {
        next(createdError("No autenticado", 401))
    }
}