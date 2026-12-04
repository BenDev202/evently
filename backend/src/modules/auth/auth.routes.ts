import { Router } from "express";
import * as controller from "./auth.controller.js";

const router = Router();

router.get("/", controller.getAll);
router.post("/", controller.create);

export default router;