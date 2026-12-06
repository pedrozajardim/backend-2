import { Router } from "express";
import EventsController from "../controllers/events.controller.js";

const router = Router()

router.get('/', EventsController.getEventsController)
router.post('/create', EventsController.createEventController)

export default router