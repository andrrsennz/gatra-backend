import express from "express";
import { createVC, generateVCQR, verifyVC } from "../controllers/vcController.js";

const router = express.Router();

router.post("/create", createVC);
router.post("/qr", generateVCQR);
router.get("/verify/:id", verifyVC);

export default router;