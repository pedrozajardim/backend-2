import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as JWTStrategy } from "passport-jwt";
import SessionsService from "../services/sessions.service.js";
import { config } from "./env.config.js";

const sessionService = new SessionsService()


const registerConfig = {
    session: false,
    usernameField: "email",
    passwordField: "password",
    passReqToCallback: true
};

const loginConfig = {
    session:false,
    usernameField:"email",
    passwordField:"password"
}

function cookieExtractor(req)  {
    return req?.cookies?.currentUser || null
}

const currentConfig = {
    jwtFromRequest : cookieExtractor,
    secretOrKey : config.jwt_secret
}

async function registerCallBack(req,username,password, done) {
    try {
        const { first_name,last_name} = req.body;
        const user = await sessionService.register({
            first_name,
            last_name,
            email: username,
            password
        })

        return done(null,user)
    }catch(error){
        return done(error);
    }
}

async function loginCallBack(email,password,done) {
    try{
        const user = await sessionService.login(email,password);
        return done(null,user)
    }catch(error){
        return done(error)
    }
}

async function current(jwtPayload,done) {
    try {
        const user = await sessionService.getUserById(jwtPayload.id)
        return done(null,user)
    } catch (error) {
        return done(error)
    }
}

export function startPassport() {
    passport.use("register", new LocalStrategy(registerConfig, registerCallBack));
    passport.use("login", new LocalStrategy(loginConfig, loginCallBack));
    passport.use("current", new JWTStrategy(currentConfig, current));
}