import express from "express";
import { registerASN, setPIN, login } from "../controllers/authController.js";

const router = express.Router();

router.post("/register-asn", registerASN);
router.post("/set-pin", setPIN);
router.post("/login", login);

export default router;