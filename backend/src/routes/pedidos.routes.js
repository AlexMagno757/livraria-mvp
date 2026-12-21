import { Router } from "express";
import { criar, buscarPorId } from "../controllers/pedidos.controller.js";

const router = Router();

router.post("/", criar);
router.get("/:id", buscarPorId);

export default router;
