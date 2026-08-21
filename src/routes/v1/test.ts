import { Router } from "express";
import { getHealth } from "../../controllers/healthController.js";

const router = Router();

router.get("/ping", (req, res) => res.status(200).json({ status: "UP" }));
router.get("/health", getHealth);

export default router;
