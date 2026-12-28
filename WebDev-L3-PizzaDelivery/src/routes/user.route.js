import { Router } from "express";
import { getUserById } from "../controllers/index.js";


const router = Router();
//get user by ID
router.get("/:id", getUserById)

export default router;