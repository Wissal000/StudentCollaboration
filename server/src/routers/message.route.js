import express from 'express';
import { getMessages, sendMessage } from '../controllers/message.controller.js';
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

router.get("/:groupId/messages", authenticate, getMessages);

router.post("/send", authenticate, sendMessage);

export default router;