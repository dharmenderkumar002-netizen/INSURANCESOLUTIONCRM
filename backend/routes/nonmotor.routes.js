import express from "express";
import { saveNonMotor } from "../controllers/nonmotor.controller.js";
const router = express.Router();

router.post("/", saveNonMotor);

export default router;
