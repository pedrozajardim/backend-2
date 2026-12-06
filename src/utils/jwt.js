import jwt from "jsonwebtoken"
import {config} from "../config/env.config.js"

export const generateToken =( {_id,email,role}) => {
    return jwt.sign({id:_id,email,role}, config.jwt_secret,{
        expiresIn: config.jwt_expires_in
    })
}

export const verifyToken =  token =>{
    return jwt.verify(token,config.jwt_secret)
}