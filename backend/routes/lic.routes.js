import express from "express";
import { saveLIC } from "../controllers/lic.controller.js";
const router = express.Router();

router.post("/", saveLIC);

export default router;
