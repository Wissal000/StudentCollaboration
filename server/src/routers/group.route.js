import express from "express";
import { createGroup, getAllGroups, joinGroup } from "../controllers/group.controller.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

router.post("/", authenticate, createGroup);

router.get("/", authenticate, getAllGroups);

router.post("/join", authenticate, joinGroup);

export default router;