import UsersRepository from "../repositories/users.repository.js";
import { hashPassword } from "../utils/hash.js";
import { createdError } from "../utils/createdError.js";
import validator from "validator"
import { comparedPassword } from "../utils/hash.js";
import { generateToken } from "../utils/jwt.js";

class SessionsService {
    constructor(repository = new UsersRepository) {
        this.repository = repository
    }

    async register(newUser) {

        const { first_name, last_name, email, password } = newUser;

        if (!first_name || !last_name || !email || !password) {
            throw createdError("Faltan Campos obligatorios", 400)
        }

        const emailNormalized = email.trim().toLowerCase()

        if (!validator.isEmail(emailNormalized)) {
            throw createdError("Email invalido", 400)
        }

        if (password.length < 6) {
            throw createdError("La contraseña debe de tener por lo menos 6 caracteres", 400)
        }

        const existing = await this.repository.findByEmail(emailNormalized)
        if (existing) {
            throw createdError("Este email ya existe", 409)
        }

        const hash = await hashPassword(password)
        const user = await this.repository.created({
            first_name,
            last_name,
            password: hash,
            email: emailNormalized

        }
        )
        return {
            id: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            role: user.role
        }
    }


    async login(email, password) {

        if (!email || !password) {
            throw createdError("Es obligatorio el email y la contraseña", 400)
        }

        const user = await this.repository.findByEmail(email)
        const valide = user && await comparedPassword(password, user.password)

        if (!valide) {
            throw createdError("credenciales invalidas", 401)
        }

        return {
            id: user.id,
            email: user.email,
            role: user.role
        }
    }


    async getUserById(id) {
        const user = await this.repository.findById(id)

        if (!user) {
            throw createdError("Sesión inválida, volvé a ingresar", 401)
        }

        return {
            id: user.id,
            email: user.email,
            role: user.role
        }
    }
}

export default SessionsService