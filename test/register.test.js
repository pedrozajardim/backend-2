import dns from "node:dns"
dns.setServers(["8.8.8.8", "1.1.1.1"])
import { test, before, after } from "node:test"
import assert from "node:assert"
import request from "supertest"
import mongoose from "mongoose"
import app from "../src/app.js"
import { UserModel } from "../src/models/User.js"

const user = {
    first_name: "Ana",
    last_name: "Pérez",
    email: "ana@mail.com",
    password: "Secreta123"
}

before(async () => {
    await mongoose.connect(process.env.MONGO_URL_TEST)
    await UserModel.deleteMany({})
})

after(async () => {
    await UserModel.deleteMany({})
    await mongoose.disconnect()
})

test("registro exitoso: 201 y sin password en la respuesta", async () => {
    const res = await request(app).post("/api/sessions/register").send(user)

    assert.strictEqual(res.status, 201)
    assert.ok(!JSON.stringify(res.body).includes("password"))
})

test("email duplicado: 409", async () => {
    const res = await request(app).post("/api/sessions/register").send(user)

    assert.strictEqual(res.status, 409)
})

test("email inválido: 400", async () => {
    const res = await request(app)
        .post("/api/sessions/register")
        .send({ ...user, email: "no-es-email" })

    assert.strictEqual(res.status, 400)
})