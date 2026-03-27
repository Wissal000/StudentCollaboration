import express from "express";
import { registerUser, loginUser, logoutUser, getUser } from "../controllers/user.controller.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// PUBLIC ROUTES
router.post("/register", registerUser);
router.post("/login", loginUser);

// PROTECTED ROUTES (needs cookie auth)
router.get("/me", authenticate, getUser);
router.post("/logout", authenticate, logoutUser);

export default router;