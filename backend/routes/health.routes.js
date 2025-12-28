import express from "express";
import { saveHealth } from "../controllers/health.controller.js";
const router = express.Router();

router.post("/", saveHealth);

export default router;
