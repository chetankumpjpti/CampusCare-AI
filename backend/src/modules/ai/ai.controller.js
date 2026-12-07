
import mongoose from "mongoose";
import { generateAIResponse } from "./ai.service.js";

import {
  createChat,
  getUserChats,
  getChatById,
  saveChatMessages,
  deleteChat,
} from "./ai.chat.service.js";

// Maximum conversation history sent to AI
const MAX_HISTORY_MESSAGES = 20;

// Chat with AI
export const chatWithAI = async (req, res) => {
  try {
    const { prompt, chatId } = req.body;

    // Validate prompt
    if (
      typeof prompt !== "string" ||
      !prompt.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid prompt.",
      });
    }

    const cleanPrompt = prompt.trim();

    if (cleanPrompt.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Prompt cannot exceed 2000 characters.",
      });
    }

    const userId = req.user.userId;
    const collegeId = req.tenantId;

    // Validate chat ID
    if (
      chatId !== undefined &&
      chatId !== null &&
      (
        typeof chatId !== "string" ||
        !mongoose.isValidObjectId(chatId)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID format.",
      });
    }

    let existingChat = null;

    // Verify chat ownership and college access
    if (chatId) {
      existingChat = await getChatById(
        chatId,
        userId,
        collegeId
      );

      if (!existingChat) {
        return res.status(404).json({
          success: false,
          message: "Chat not found.",
        });
      }
    }

    // Limit previous conversation history
    const conversationHistory = existingChat
      ? existingChat.messages
          .slice(-MAX_HISTORY_MESSAGES)
          .map((message) => ({
            role: message.role,
            content: message.content,
          }))
      : [];

    // Generate AI response
    const result = await generateAIResponse(
      cleanPrompt,
      conversationHistory
    );

    if (
      !result ||
      typeof result.response !== "string" ||
      !result.response.trim()
    ) {
      throw new Error("AI response generation failed.");
    }

    let chat;

    if (chatId) {
      chat = await saveChatMessages(
        chatId,
        userId,
        collegeId,
        cleanPrompt,
        result.response
      );
    } else {
      chat = await createChat(
        userId,
        collegeId,
        cleanPrompt
      );

      if (chat) {
        chat = await saveChatMessages(
          chat._id,
          userId,
          collegeId,
          cleanPrompt,
          result.response
        );
      }
    }

    if (!chat) {
      return res.status(500).json({
        success: false,
        message: "Unable to save chat messages.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "AI response generated and chat saved successfully.",
      data: {
        chatId: chat._id,
        title: chat.title,
        response: result.response,
        model: result.model,
        messages: chat.messages,
      },
    });

  } catch (error) {
    console.error("AI Controller Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to process your AI request. Please try again later.",
    });
  }
};

// Get all chats of logged-in user
export const getMyChats = async (req, res) => {
  try {
    const chats = await getUserChats(
      req.user.userId,
      req.tenantId
    );

    return res.status(200).json({
      success: true,
      message: "Chat history fetched successfully.",
      data: chats,
    });

  } catch (error) {
    console.error("Get Chats Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch chat history.",
    });
  }
};

// Get single chat by ID
export const getMyChatById = async (req, res) => {
  try {
    const { chatId } = req.params;

    // Validate chat ID
    if (!mongoose.isValidObjectId(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID format.",
      });
    }

    const chat = await getChatById(
      chatId,
      req.user.userId,
      req.tenantId
    );

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Chat fetched successfully.",
      data: chat,
    });

  } catch (error) {
    console.error("Get Chat Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch chat.",
    });
  }
};

// Delete user's own chat
export const deleteMyChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    if (!mongoose.isValidObjectId(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID format.",
      });
    }

    const chat = await deleteChat(
      chatId,
      req.user.userId,
      req.tenantId
    );

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Chat deleted successfully.",
    });

  } catch (error) {
    console.error("Delete Chat Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete chat.",
    });
  }
};
