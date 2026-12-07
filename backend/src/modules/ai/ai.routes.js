
import express from "express";

import {
  chatWithAI,
  getMyChats,
  getMyChatById,
  deleteMyChat,
} from "./ai.controller.js";

import { authenticateUser } from "../../middlewares/auth.middleware.js";
import { requireCollegeTenant } from "../../middlewares/tenant.middleware.js";
import { doubleCsrfProtection } from "../../middlewares/csrf.middleware.js";

const router = express.Router();

// All AI routes require authentication and college access
router.use(authenticateUser, requireCollegeTenant);

// Send AI message
router.post("/chat", doubleCsrfProtection, chatWithAI);

// Get all conversations
router.get("/chats", getMyChats);

// Get single conversation
router.get("/chats/:chatId", getMyChatById);

// Delete conversation
router.delete("/chats/:chatId", doubleCsrfProtection, deleteMyChat);

export default router;
