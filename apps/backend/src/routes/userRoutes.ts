import { Router } from "express";
import { getAllUsers, createUser } from "../controllers/UserController.js";
import { verifyToken } from "../middlewares/auth.js";

const router = Router();

router.get("/", verifyToken, getAllUsers);
router.post("/", verifyToken, createUser);

export default router;
