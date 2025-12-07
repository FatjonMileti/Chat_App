import { Router } from "express";
import { listUsers } from "../controllers/user.controller";

const router = Router();

router.get("/:userId", listUsers);

export default router;
